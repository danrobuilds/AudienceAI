import asyncio
import json
from typing import Dict, Any, Optional
from langchain_core.messages import SystemMessage, HumanMessage
from services.openai_service import initialize_llm
from agent.context import get_company_context
from tools.tool_calling import (
    search_document_library_mcp_tool_def,
    web_search_mcp_tool_def,
    search_linkedin_posts_mcp_tool_def,
    search_blog_posts_mcp_tool_def,
    image_web_search_mcp_tool_def,
    generate_image_mcp_tool_def,
    create_diagram_mcp_tool_def,
    call_mcp_tools,
)

# -------------------------------------------------------------------------------------------------
# Helper – choose appropriate atomic tools for the task
# -------------------------------------------------------------------------------------------------

def build_atomic_tools():
    """Return the list of low-level tools that the router LLM can call."""
    return [
        search_document_library_mcp_tool_def,
        web_search_mcp_tool_def,
        search_linkedin_posts_mcp_tool_def,
        search_blog_posts_mcp_tool_def,
        image_web_search_mcp_tool_def,
        generate_image_mcp_tool_def,
        create_diagram_mcp_tool_def,
    ]

# -------------------------------------------------------------------------------------------------
# Primary entry point – handle follow-up queries
# -------------------------------------------------------------------------------------------------

async def route_followup_query(
    followup_query: str,
    existing_content: Dict[str, Any],
    modality: str,
    tenant_id: str,
    async_log_callback: Optional[callable] = None,
) -> Dict[str, Any]:
    """Handle a follow-up request by letting a single LLM session call atomic tools directly."""

    async def _log(msg: str):
        if async_log_callback:
            await asyncio.wait_for(async_log_callback(msg), timeout=5.0)
        else:
            print(f"[ROUTER] {msg}")

    await _log(f"Processing follow-up: {followup_query[:80]}…")

    # ----------------------------------------------------------------------
    # Build initial prompt
    # ----------------------------------------------------------------------
    company_ctx = await get_company_context(tenant_id)

    system_msg = SystemMessage(
        content=f"""
        You are an expert marketing-content editor. Your job is to update the existing post so it fully addresses the user's follow-up request.

        You have access to several tools for research and media generation. Use them only when needed:
        - search_document_library, web_search            → gather company docs or external facts
        - search_linkedin_posts, search_blog_posts       → get reference examples
        - image_web_search, generate_image, create_diagram → create or find visuals

        Workflow guideline:
        1. Think if you already have enough info to comply with the follow-up. If not, call one or more research tools.
        2. Once informed, rewrite or extend the post directly in the chat. Use the search_linkedin_posts or search_blog_posts tools to find examples of successful posts if needed.
        3. Call a visual-creation tool only if the follow-up specifically asks for imagery changes.
        4. When finished, reply with a JSON object {{"post_content": str, "generated_images": list}} and NOTHING else.
        """)

    human_msg = HumanMessage(
        content=f"""
        Follow-up request: {followup_query}

        Current content:
        Post: {existing_content.get('post_content', '')[:20000]}
        Images: {len(existing_content.get('generated_images', []))} attached
        Platform: {modality}
        """)

    # ----------------------------------------------------------------------
    # Run the LLM loop with tool calling
    # ----------------------------------------------------------------------
    llm = initialize_llm()
    llm_with_tools = llm.bind_tools(build_atomic_tools(), tool_choice="auto")

    messages = [system_msg, human_msg]
    generated_images: list = []
    max_rounds = 3
    final_response = None

    for _ in range(max_rounds):
        response = await llm_with_tools.ainvoke(messages)
        messages.append(response)

        if not response.tool_calls:
            final_response = response
            break

        # Execute all requested tools concurrently and feed the outputs back
        tool_messages, new_images = await call_mcp_tools(response, async_log_callback, tenant_id)
        generated_images.extend(new_images)
        messages.extend(tool_messages)

    if final_response is None:
        # Fail-safe: if the model never stopped calling tools
        final_response = await llm.ainvoke(messages + [HumanMessage(content="Please now provide the final JSON object as instructed above.")])

    # ----------------------------------------------------------------------
    # Parse / assemble return payload
    # ----------------------------------------------------------------------
    try:
        raw = (final_response.content or "").strip()
        if raw.startswith("```"):
            # Strip markdown code fences the model sometimes wraps JSON in
            raw = raw.strip("`").removeprefix("json").strip()
        result_obj = json.loads(raw)
        post_content = result_obj.get("post_content", existing_content.get("post_content", ""))
    except Exception:
        # Model didn't output strict JSON – fallback to raw content string
        post_content = final_response.content

    updated = existing_content.copy()
    updated["post_content"] = post_content
    if generated_images:
        updated.setdefault("generated_images", []).extend(generated_images)

    return updated
