import ChatService from '#services/chat_service'
import { HttpContext } from '@adonisjs/core/http'

export default class ChatController {
  private chatService = new ChatService()

  public async chat({ request }: HttpContext): Promise<string> {
    const { message } = request.all()

    return this.chatService.chatUsingLocalLLM(message)
  }
}
