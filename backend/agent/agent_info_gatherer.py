import asyncio
from langchain_core.messages import SystemMessage, HumanMessage
from tools.tool_calling import (
    search_document_library_mcp_tool_def, 
    web_search_mcp_tool_def,
    call_mcp_tools
)

async def gather_information(user_prompt_text: str, llm, async_log_callback=None, company_context: str = "", tenant_id: str = ""):
    """
    Agent 1: Gather comprehensive information relevant to the user's request.
    """
    async def _log(message):
        if async_log_callback:
            await asyncio.wait_for(async_log_callback(message), timeout=5.0)
        else:
            print(f"[LOG] {message}") 

    await _log("\n=== PHASE 1: INFORMATION GATHERING ===")
    
    llm_with_info_tools = llm.bind_tools(
        [search_document_library_mcp_tool_def, web_search_mcp_tool_def],
        tool_choice="auto"
    )
    
    info_system_message = f"""
        {company_context} 
        
        You are an expert research agent. Your goal is to efficiently gather information for a user's request using the available tools.

        **Efficiency is key. Parallel tool calls are required.**

        1.  **Analyze the Request**: First, understand the user's request.
        2.  **Plan your Tool Calls**: Based on the request, decide which tools you need.
            - If the request is about a person, product, or company-specific topic, you will likely need information from BOTH internal documents and the public web. In this case, you MUST call `search_document_library` and `web_search` in the SAME turn. Do not call them one after the other.
            - If the request is more general, you may only need one tool.
        3.  **Execute and Summarize**: Call the planned tools. After one or two rounds of gathering information, provide a comprehensive summary of your findings.

        **Example for a specific topic:**
        User Request: "Write about our founder, Jane Doe."
        Correct Action (First Turn): Call `search_document_library` for "Jane Doe" AND `web_search` for "Jane Doe founder" simultaneously.
        Incorrect Action: Call `web_search` first, then `search_document_library` in the next turn.
    """

    info_human_message = f"Please gather information for this request: '{user_prompt_text}'"
    
    messages = [SystemMessage(content=info_system_message), HumanMessage(content=info_human_message)]
    
    max_rounds = 2
    
    try:
        for round_num in range(max_rounds):
            await _log(f"Round {round_num + 1}/{max_rounds}: Calling model for information gathering...")
            
            response = await llm_with_info_tools.ainvoke(messages)
            
            # If the model responds with content instead of tool calls, we're done.
            if not response.tool_calls:
                await _log("Model finished gathering information.")
                return response.content
            
            # Add the model's tool-calling request to the message history
            messages.append(response)
            
            # Execute the requested tools
            await _log(f"Executing tools: {[tc['name'] for tc in response.tool_calls]}")
            tool_messages, _ = await call_mcp_tools(response, async_log_callback, tenant_id)
            
            # Add the tool results to the message history
            messages.extend(tool_messages)

        # If the loop finishes without the model providing a final answer, summarize and return.
        await _log("Max rounds reached. Summarizing gathered information.")
        summary_prompt = HumanMessage(content="You have reached the maximum number of tool calls. Please provide a detailed summary of the information you have gathered so far. List all of the KEY FACTS, CONCEPTS, AND NUMBERS that are DIRECTLY SUPPORTED BY THE INFORMATION YOU HAVE GATHERED.")
        final_response = await llm.ainvoke(messages + [summary_prompt])
        return final_response.content
        
    except Exception as e:
        import traceback
        tb_str = traceback.format_exc()
        await _log(f"Error in information gathering: {e}\n{tb_str}")
        return f"Information gathering error: {e}" 