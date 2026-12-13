import asyncio
from ragcore import build_rag

async def test():
    print("Building RAG...")
    rag = build_rag()
    print("Initializing LightRAG...")
    await rag._ensure_lightrag_initialized()
    print("LightRAG initialized!")
    print("Querying...")
    result = await rag.lightrag.aquery('O que é e-Auditoria?', param=None)
    print(f"Query done, result: {repr(result)}")
    return result

r = asyncio.run(test())
with open('test_result.txt', 'w', encoding='utf-8') as f:
    f.write('RESULT: ' + repr(r))
print("Script completed")
