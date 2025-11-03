import router from '@adonisjs/core/services/router'
const RAGController = () => import('#controllers/rag_controller')

router.post('/rag-bot', [RAGController, 'ragBot'])
router.post('/rag-chatbot', [RAGController, 'ragChatbot'])
