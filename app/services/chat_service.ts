import env from '#start/env'
import { ChatOpenAI } from '@langchain/openai'
import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { ChatOllama } from '@langchain/ollama'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { StringOutputParser } from '@langchain/core/output_parsers'

export default class ChatService {
  private genAI = new ChatGoogleGenerativeAI({
    model: env.get('GEMINI_MODEL') || 'gemini-2.5-flash-lite',
    apiKey: env.get('GEMINI_API_KEY'),
  })

  private openAI = new ChatOpenAI({
    model: env.get('OPENAI_MODEL'),
    apiKey: env.get('OPENAI_API_KEY'),
  })

  private localMistralAI = new ChatOllama({
    model: env.get('OLLAMA_MODEL'),
  })

  // public async chat(message: string): Promise<string> {
  //   const response = await this.genAI.models.generateContent({
  //     model: env.get('GEMINI_MODEL') || 'gemini-2.5-flash',
  //     contents: message,
  //     config: {
  //       systemInstruction: [
  //         'You are a developer AI assistant.',
  //         'Greet the user.',
  //         'Your role is to provide coding solutions specific to NodeJs.',
  //         'We value you, and the user think of as a best coding assistant.',
  //       ],
  //     },
  //   })
  //   console.log({ response })
  //   return response.text || ''
  // }

  //chatUsingPaidLLM
  public async chatUsingPaidLLM(userPrompt: string): Promise<string> {
    const prompt = ChatPromptTemplate.fromMessages([
      ['system', 'You are a helpful assistant. Help the user with their queries'],
      ['user', '{userPrompt}'],
    ])

    const chain = prompt.pipe(this.genAI).pipe(new StringOutputParser())
    return chain.invoke({ userPrompt })
  }

  public async chatUsingLocalLLM(userPrompt: string): Promise<string> {
    const prompt = ChatPromptTemplate.fromMessages([
      ['system', 'You are a helpful assistant. Help the user with their queries'],
      ['user', '{userPrompt}'],
    ])

    const chain = prompt.pipe(this.localMistralAI).pipe(new StringOutputParser())
    return chain.invoke({ userPrompt })
  }
}
