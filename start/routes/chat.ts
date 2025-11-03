import router from '@adonisjs/core/services/router'
const ChatController = () => import('#controllers/chat_controller')

router.post('/chat', [ChatController, 'chat'])
