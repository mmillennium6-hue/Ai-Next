// ===== CONFIGURAÇÕES =====
const CONFIG = {
    API_URL: 'http://localhost:3000/api',
    WS_URL: 'ws://localhost:3000',
    ENCRYPTION_KEY: 'nexai-social-2024-secure-key',
    MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
    ALLOWED_TYPES: {
        image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
        video: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
        audio: ['audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/midi'],
        document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    },
    AI_MODES: {
        general: 'Assistente Geral',
        creative: 'Criativo',
        technical: 'Técnico',
        friendly: 'Amigável',
        professional: 'Profissional'
    }
};

// ===== ESTADO DA APLICAÇÃO =====
const AppState = {
    user: null,
    token: null,
    socket: null,
    currentChat: null,
    uploadQueue: [],
    notifications: [],
    onlineUsers: [],
    aiMode: 'general',
    isOnline: true,
    unreadMessages: 0,
    unreadNotifications: 0,
    currentPage: 'feed'
};

// ===== ELEMENTOS DOM =====
const DOM = {
    // Screens
    globalLoader: document.getElementById('global-loader'),
    welcomeScreen: document.getElementById('welcome-screen'),
    mainApp: document.getElementById('main-app'),
    
    // Modals
    registerModal: document.getElementById('register-modal'),
    loginModal: document.getElementById('login-modal'),
    chatModal: document.getElementById('chat-modal'),
    uploadModal: document.getElementById('upload-modal'),
    
    // Forms
    registerForm: document.getElementById('register-form'),
    loginForm: document.getElementById('login-form'),
    
    // Navigation
    navItems: document.querySelectorAll('.nav-item'),
    logoutBtn: document.getElementById('logout-btn'),
    
    // User Elements
    userAvatar: document.getElementById('user-avatar'),
    avatarImg: document.getElementById('avatar-img'),
    profileName: document.getElementById('profile-name'),
    profileEmail: document.getElementById('profile-email'),
    profileAvatar: document.getElementById('profile-avatar'),
    currentAvatar: document.getElementById('current-avatar'),
    
    // Feed
    postText: document.getElementById('post-text'),
    submitPost: document.getElementById('submit-post'),
    postMediaPreview: document.getElementById('post-media-preview'),
    feedPosts: document.getElementById('feed-posts'),
    
    // Chat
    chatMessages: document.getElementById('chat-messages'),
    chatInput: document.getElementById('chat-input'),
    sendChatMessage: document.getElementById('send-chat-message'),
    
    // AI
    aiQuickInput: document.getElementById('ai-quick-input'),
    aiQuickSend: document.getElementById('ai-quick-send'),
    
    // Upload
    uploadZone: document.getElementById('upload-zone'),
    fileInput: document.getElementById('file-input'),
    browseFiles: document.getElementById('browse-files'),
    uploadProgress: document.getElementById('upload-progress'),
    uploadPreview: document.getElementById('upload-preview'),
    confirmUpload: document.getElementById('confirm-upload'),
    cancelUpload: document.getElementById('cancel-upload'),
    
    // Buttons
    showRegister: document.getElementById('show-register'),
    showLogin: document.getElementById('show-login'),
    closeModals: document.querySelectorAll('.close-modal, .close-chat, .close-upload'),
    quickUpload: document.getElementById('quick-upload'),
    switchToLogin: document.getElementById('switch-to-login'),
    switchToRegister: document.getElementById('switch-to-register'),
    
    // Widgets
    onlineFriends: document.getElementById('online-friends'),
    onlineChats: document.getElementById('online-chats'),
    friendSuggestions: document.getElementById('friend-suggestions'),
    aiSuggestions: document.getElementById('ai-suggestions')
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
    // Simular carregamento inicial
    setTimeout(() => {
        DOM.globalLoader.style.display = 'none';
        checkAuth();
    }, 2000);
    
    setupEventListeners();
    setupDragAndDrop();
    loadSampleData();
}

function setupEventListeners() {
    // Tela de boas-vindas
    DOM.showRegister?.addEventListener('click', () => showModal('register'));
    DOM.showLogin?.addEventListener('click', () => showModal('login'));
    
    // Fechar modais
    DOM.closeModals.forEach(btn => {
        btn.addEventListener('click', () => closeAllModals());
    });
    
    // Switch entre login/registro
    DOM.switchToLogin?.addEventListener('click', (e) => {
        e.preventDefault();
        closeAllModals();
        showModal('login');
    });
    
    DOM.switchToRegister?.addEventListener('click', (e) => {
        e.preventDefault();
        closeAllModals();
        showModal('register');
    });
    
    // Formulários
    DOM.registerForm?.addEventListener('submit', handleRegister);
    DOM.loginForm?.addEventListener('click', handleLogin);
    
    // Validação de senha em tempo real
    const passwordInput = document.getElementById('register-password');
    if (passwordInput) {
        passwordInput.addEventListener('input', validatePasswordStrength);
    }
    
    // Navegação
    DOM.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            switchPage(page);
            DOM.navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Logout
    DOM.logoutBtn?.addEventListener('click', handleLogout);
    
    // Postagem
    DOM.submitPost?.addEventListener('click', createPost);
    DOM.postText?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            createPost();
        }
    });
    
    // Chat
    DOM.sendChatMessage?.addEventListener('click', sendMessage);
    DOM.chatInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // AI Quick Chat
    DOM.aiQuickSend?.addEventListener('click', sendAIQuickMessage);
    DOM.aiQuickInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendAIQuickMessage();
        }
    });
    
    // Upload
    DOM.quickUpload?.addEventListener('click', () => showModal('upload'));
    DOM.browseFiles?.addEventListener('click', () => DOM.fileInput.click());
    DOM.fileInput.addEventListener('change', handleFileSelect);
    DOM.confirmUpload?.addEventListener('click', handleUpload);
    DOM.cancelUpload?.addEventListener('click', () => closeAllModals());
    
    // Opções de mídia
    document.querySelectorAll('.media-option').forEach(option => {
        option.addEventListener('click', handleMediaOption);
    });
    
    // Ações da IA
    document.querySelectorAll('.ai-action').forEach(action => {
        action.addEventListener('click', handleAIAction);
    });
    
    // Detect online/offline
    window.addEventListener('online', () => {
        AppState.isOnline = true;
        showToast('Você está online novamente', 'success');
    });
    
    window.addEventListener('offline', () => {
        AppState.isOnline = false;
        showToast('Você está offline', 'warning');
    });
    
    // Atualizar contador de caracteres
    if (DOM.postText) {
        DOM.postText.addEventListener('input', updateCharacterCount);
    }
}

// ===== AUTENTICAÇÃO =====
function checkAuth() {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
        try {
            AppState.token = token;
            AppState.user = JSON.parse(userData);
            showMainApp();
            connectWebSocket();
        } catch (e) {
            localStorage.clear();
            showWelcomeScreen();
        }
    } else {
        showWelcomeScreen();
    }
}

function showWelcomeScreen() {
    DOM.welcomeScreen.classList.remove('hidden');
    DOM.mainApp.classList.add('hidden');
}

function showMainApp() {
    DOM.welcomeScreen.classList.add('hidden');
    DOM.mainApp.classList.remove('hidden');
    
    if (AppState.user) {
        updateUserInterface();
        loadUserData();
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('first-name').value,
        lastName: document.getElementById('last-name').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value,
        birthdate: document.getElementById('birthdate').value,
        gender: document.querySelector('input[name="gender"]:checked')?.value,
        terms: document.getElementById('terms').checked
    };
    
    // Validação
    if (!validateEmail(formData.email)) {
        showToast('Email inválido', 'error');
        return;
    }
    
    if (!validatePassword(formData.password)) {
        showToast('Senha muito fraca', 'error');
        return;
    }
    
    if (!formData.terms) {
        showToast('Você deve aceitar os termos', 'error');
        return;
    }
    
    try {
        showLoading();
        
        // Simular registro (substitua por API real)
        await simulateRegister(formData);
        
        showToast('Conta criada com sucesso!', 'success');
        closeAllModals();
        showModal('login');
        
    } catch (error) {
        showToast(error.message || 'Erro no registro', 'error');
    } finally {
        hideLoading();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const remember = document.getElementById('remember-me')?.checked;
    
    if (!email || !password) {
        showToast('Preencha todos os campos', 'error');
        return;
    }
    
    try {
        showLoading();
        
        // Simular login (substitua por API real)
        const userData = await simulateLogin(email, password);
        
        // Salvar dados
        AppState.user = userData.user;
        AppState.token = userData.token;
        
        if (remember) {
            localStorage.setItem('token', userData.token);
            localStorage.setItem('user', JSON.stringify(userData.user));
        } else {
            sessionStorage.setItem('token', userData.token);
            sessionStorage.setItem('user', JSON.stringify(userData.user));
        }
        
        showToast('Login bem-sucedido!', 'success');
        closeAllModals();
        showMainApp();
        connectWebSocket();
        
    } catch (error) {
        showToast(error.message || 'Erro no login', 'error');
    } finally {
        hideLoading();
    }
}

function handleLogout() {
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.clear();
        sessionStorage.clear();
        AppState.user = null;
        AppState.token = null;
        
        if (AppState.socket) {
            AppState.socket.close();
        }
        
        showWelcomeScreen();
        showToast('Logout realizado', 'info');
    }
}

// ===== WEBSOCKET =====
function connectWebSocket() {
    if (!AppState.token) return;
    
    try {
        AppState.socket = new WebSocket(`${CONFIG