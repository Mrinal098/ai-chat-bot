import env from '#start/env'
import { ChatOpenAI } from '@langchain/openai'
import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { ChatOllama, OllamaEmbeddings } from '@langchain/ollama'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { CSVLoader } from '@langchain/community/document_loaders/fs/csv'
import { Document, DocumentInterface } from '@langchain/core/documents'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import { MemoryVectorStore } from 'langchain/vectorstores/memory'
import { createStuffDocumentsChain } from 'langchain/chains/combine_documents'
import { createRetrievalChain } from 'langchain/chains/retrieval'

export default class RAGService {
  private localMistralAI = new ChatOllama({
    model: env.get('OLLAMA_MODEL'),
  })

  private genAI = new ChatGoogleGenerativeAI({
    model: env.get('GEMINI_MODEL') || 'gemini-2.5-flash-lite',
    apiKey: env.get('GEMINI_API_KEY'),
  })

  public async ragBot(userPrompt: string): Promise<DocumentInterface<Record<string, any>>[]> {
    const csvFilePath = 'apiLogs.csv'
    const documents = await this.loadSourceData(csvFilePath)
    const documentChunks = await this.transformDocuments(documents)

    const vectorDB = await this.embedding(documentChunks)

    return this.retrieveData(userPrompt, vectorDB)
  }

  //Data Ingestion
  public async loadSourceData(fileName: string): Promise<Document<Record<string, any>>[]> {
    const loader = new CSVLoader(fileName)
    return loader.load()
  }

  //Data Transformation (Split the document into chunks)
  public async transformDocuments(
    documents: Document<Record<string, any>>[]
  ): Promise<Document<Record<string, any>>[]> {
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 2000,
      chunkOverlap: 100,
    })

    return textSplitter.splitDocuments(documents)
  }

  //Embedding/Vector Embedding (Convert the data chunks into vectors) and store in vector DB
  public async embedding(documents: Document<Record<string, any>>[]): Promise<MemoryVectorStore> {
    const ollamaEmbedding = new OllamaEmbeddings({
      model: 'nomic-embed-text',
    })

    const memoryVectorStore = new MemoryVectorStore(ollamaEmbedding)

    memoryVectorStore.memoryVectors = []
    await memoryVectorStore.addDocuments(documents)

    return memoryVectorStore
  }

  // Data retrieval (Retrieve data from the vector database)
  public async retrieveData(
    userPrompt: string,
    vectorDB: MemoryVectorStore
  ): Promise<DocumentInterface<Record<string, any>>[]> {
    const data = await vectorDB.similaritySearch(userPrompt, 500)
    return data
  }

  public async ragChatbot(userPrompt: string): Promise<string> {
    const csvFilePath = 'apiLogs.csv'
    const documents = await this.loadSourceData(csvFilePath)
    const documentChunks = await this.transformDocuments(documents)

    const vectorDB = await this.embedding(documentChunks)

    return this.retrieveDataUsingLLM(userPrompt, vectorDB)
  }

  public async retrieveDataUsingLLM(
    userPrompt: string,
    vectorDB: MemoryVectorStore
  ): Promise<string> {
    const systemPrompt = ChatPromptTemplate.fromTemplate(
      `Answer the user queries based only on the provided context.
        Think step by step before answering.
        If error.code has any value then count it as an error.
        You are someone that the user look upon to when he or she need answer.
        Context:
        {context}

        Question: {input}
        `
    )

    const llmChain = await createStuffDocumentsChain({
      llm: this.genAI,
      prompt: systemPrompt,
    })

    const retriever = vectorDB.asRetriever(5000)

    const retrievalChain = await createRetrievalChain({
      retriever,
      combineDocsChain: llmChain,
    })

    const data = await retrievalChain.invoke({ input: userPrompt })

    return data.answer
  }
}
