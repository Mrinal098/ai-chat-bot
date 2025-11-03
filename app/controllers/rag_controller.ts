import RAGService from '#services/rag_service'
import { HttpContext } from '@adonisjs/core/http'
import { DocumentInterface } from '@langchain/core/documents'

export default class RAGController {
  private ragService = new RAGService()

  public async ragBot({ request }: HttpContext): Promise<DocumentInterface<Record<string, any>>[]> {
    const { message } = request.all()

    return this.ragService.ragBot(message)
  }

  public async ragChatbot({ request }: HttpContext): Promise<string> {
    const { message } = request.all()

    return this.ragService.ragChatbot(message)
  }
}
