/**
 * Zylo App - Sistema Premium de Reservas Online
 * JavaScript principal para funcionalidad interactiva
 * Desarrollado para barbería premium con experiencia moderna
 */

// ========================================
// GESTIÓN DE ESTADO DE LA APLICACIÓN
// ========================================

let appState = {
    currentPage: 'homePage',
    booking: {
        service: null,
        serviceName: null,
        price: null,
        duration: null,
        date: null,
        time: null,
        barber: 'Carlos Mendoza'
    },
    navigationStack: [],
    user: {
        name: 'Juan Pérez',
        email: 'juan.perez@email.com',
        phone: '+57 300 123 4567',
        membershipLevel: 'Gold'
    }
};

// ========================================
// SISTEMA DE TEMAS
// ========================================

function toggleTheme() {
    const body = document.body;
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    const themeToggleDesktop = document.getElementById('themeToggleDesktop');
    
    if (body.classList.contains('light-theme')) {
        // Cambiar a tema oscuro
        body.classList.remove('light-theme');
        body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
        
        // Actualizar iconos de los botones
        if (themeToggleMobile) {
            themeToggleMobile.innerHTML = '<span><i class="fas fa-moon"></i></span>';
        }
        if (themeToggleDesktop) {
            themeToggleDesktop.innerHTML = '<span><i class="fas fa-moon"></i></span>';
        }
    } else {
        // Cambiar a tema claro
        body.classList.remove('dark-theme');
        body.classList.add('light-theme');
        localStorage.setItem('theme', 'light');
        
        // Actualizar iconos de los botones
        if (themeToggleMobile) {
            themeToggleMobile.innerHTML = '<span><i class="fas fa-sun"></i></span>';
        }
        if (themeToggleDesktop) {
            themeToggleDesktop.innerHTML = '<span><i class="fas fa-sun"></i></span>';
        }
    }
}

// Inicializar tema al cargar la página
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const body = document.body;
    
    // Determinar tema inicial
    let initialTheme = 'dark'; // por defecto
    if (savedTheme) {
        initialTheme = savedTheme;
    } else if (!prefersDark) {
        initialTheme = 'light';
    }
    
    // Aplicar tema
    body.classList.remove('light-theme', 'dark-theme');
    body.classList.add(initialTheme + '-theme');
    
    // Actualizar iconos de botones
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    const themeToggleDesktop = document.getElementById('themeToggleDesktop');
    const icon = initialTheme === 'light' ? 'fa-sun' : 'fa-moon';
    
    if (themeToggleMobile) {
        themeToggleMobile.innerHTML = `<span><i class="fas ${icon}"></i></span>`;
    }
    if (themeToggleDesktop) {
        themeToggleDesktop.innerHTML = `<span><i class="fas ${icon}"></i></span>`;
    }
}

// ========================================
// SISTEMA DE NAVEGACIÓN
// ========================================

function navigateTo(pageId) {
    // Almacenar página actual en el stack de navegación
    if (appState.currentPage !== pageId) {
        appState.navigationStack.push(appState.currentPage);
    }

    // Ocultar todas las páginas
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Mostrar página seleccionada
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        appState.currentPage = pageId;

        // Actualizar estados de navegación
        updateNavigationState(pageId);
        
        // Actualizar título de página para escritorio
        updatePageTitle(pageId);

        // Scroll al inicio
        window.scrollTo(0, 0);
    }
}

function goBack() {
    if (appState.navigationStack.length > 0) {
        const previousPage = appState.navigationStack.pop();
        navigateTo(previousPage);
    } else {
        navigateTo('homePage');
    }
}

function updateNavigationState(pageId) {
    // Actualizar navegación inferior
    document.querySelectorAll('.bottom-nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Actualizar navegación de sidebar
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Establecer estado activo basado en la página
    const pageNavMap = {
        'homePage': 0,
        'servicePage': 1,
        'appointmentsPage': 2,
        'galleryPage': 3,
        'profilePage': 4
    };

    if (pageNavMap[pageId] !== undefined) {
        const bottomNavLinks = document.querySelectorAll('.bottom-nav-link');
        const sidebarNavLinks = document.querySelectorAll('.nav-link');
        
        if (bottomNavLinks[pageNavMap[pageId]]) {
            bottomNavLinks[pageNavMap[pageId]].classList.add('active');
        }
        
        if (sidebarNavLinks[pageNavMap[pageId]]) {
            sidebarNavLinks[pageNavMap[pageId]].classList.add('active');
        }
    }
}

function updatePageTitle(pageId) {
    const titles = {
        'homePage': 'Dashboard',
        'servicePage': 'Seleccionar Servicio',
        'datetimePage': 'Fecha y Hora',
        'confirmationPage': 'Confirmar Reserva',
        'appointmentsPage': 'Mis Turnos',
        'profilePage': 'Mi Perfil',
        'galleryPage': 'Galería',
        'settingsPage': 'Configuración'
    };

    const titleElement = document.getElementById('pageTitle');
    if (titleElement) {
        titleElement.textContent = titles[pageId] || 'Zylo';
    }
}

// ========================================
// SELECCIÓN DE SERVICIOS
// ========================================

function selectService(serviceId, serviceName, price, duration, element) {
    appState.booking.service = serviceId;
    appState.booking.serviceName = serviceName;
    appState.booking.price = price;
    appState.booking.duration = duration;

    // Agregar animación de selección
    element.style.transform = 'scale(0.95)';
    setTimeout(() => {
        element.style.transform = '';
        navigateTo('datetimePage');
    }, 200);
}

// ========================================
// SELECCIÓN DE FECHA Y HORA
// ========================================

function selectDate(element, date) {
    // Remover selección previa
    document.querySelectorAll('.calendar-day').forEach(day => {
        day.classList.remove('selected');
    });

    // Agregar selección
    element.classList.add('selected');
    appState.booking.date = date;

    // Habilitar botón de continuar si también se seleccionó la hora
    checkContinueButton();

    // Auto-scroll a slots de tiempo en móvil
    if (window.innerWidth < 768) {
        setTimeout(() => {
            document.querySelector('.time-slots-container').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }, 300);
    }
}

function selectTime(element, time) {
    // Remover selección previa
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });

    // Agregar selección
    element.classList.add('selected');
    appState.booking.time = time;

    // Habilitar botón de continuar
    checkContinueButton();
}

// Filtrar slots de tiempo por período
function filterTimeSlots(period) {
    // Actualizar estados de tabs
    document.querySelectorAll('.period-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');

    // Definir slots de tiempo para cada período
    const timeSlots = {
        morning: [
            { time: '08:00', available: true },
            { time: '08:30', available: true },
            { time: '09:00', available: true },
            { time: '09:30', available: false },
            { time: '10:00', available: true },
            { time: '10:30', available: true },
            { time: '11:00', available: false },
            { time: '11:30', available: true }
        ],
        afternoon: [
            { time: '12:00', available: true },
            { time: '12:30', available: true },
            { time: '14:00', available: false },
            { time: '14:30', available: true },
            { time: '15:00', available: true },
            { time: '15:30', available: true },
            { time: '16:00', available: true },
            { time: '16:30', available: false }
        ],
        evening: [
            { time: '17:00', available: true },
            { time: '17:30', available: true },
            { time: '18:00', available: false },
            { time: '18:30', available: true },
            { time: '19:00', available: true },
            { time: '19:30', available: true },
            { time: '20:00', available: false },
            { time: '20:30', available: true }
        ]
    };

    // Actualizar grid de slots de tiempo
    const grid = document.getElementById('timeSlotsGrid');
    grid.innerHTML = '';

    timeSlots[period].forEach(slot => {
        const slotElement = document.createElement('div');
        slotElement.className = `time-slot ${!slot.available ? 'unavailable' : ''}`;
        slotElement.textContent = slot.time;
        
        if (slot.available) {
            slotElement.onclick = function() { selectTime(this, slot.time); };
        }
        
        grid.appendChild(slotElement);
    });
}

// Verificar estado del botón de continuar
function checkContinueButton() {
    const continueBtn = document.getElementById('continueBtn');
    if (continueBtn) {
        if (appState.booking.date && appState.booking.time) {
            continueBtn.disabled = false;
            continueBtn.style.opacity = '1';
        } else {
            continueBtn.disabled = true;
            continueBtn.style.opacity = '0.6';
        }
    }
}

// ========================================
// CONFIRMACIÓN DE RESERVA
// ========================================

function proceedToConfirmation() {
    if (appState.booking.date && appState.booking.time) {
        updateConfirmationDetails();
        navigateTo('confirmationPage');
    } else {
        showToast('Por favor selecciona fecha y hora', 'error');
    }
}

function updateConfirmationDetails() {
    document.getElementById('confirmService').textContent = appState.booking.serviceName;
    document.getElementById('confirmDate').textContent = formatDate(appState.booking.date);
    document.getElementById('confirmTime').textContent = appState.booking.time;
    document.getElementById('confirmDuration').textContent = `${appState.booking.duration} minutos`;
    document.getElementById('confirmPrice').textContent = `${appState.booking.price.toLocaleString('es-CO')}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('es-ES', options);
}

function confirmReservation() {
    // Mostrar estado de carga
    const button = event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '<div class="loading-spinner" style="width: 20px; height: 20px; margin: 0 auto;"></div>';
    button.disabled = true;

    // Simular llamada a API
    setTimeout(() => {
        // Resetear estado de reserva
        appState.booking = {
            service: null,
            serviceName: null,
            price: null,
            duration: null,
            date: null,
            time: null,
            barber: 'Carlos Mendoza'
        };

        // Restaurar botón
        button.innerHTML = originalText;
        button.disabled = false;

        // Mostrar mensaje de éxito
        showToast('¡Reserva confirmada exitosamente! Te enviaremos un recordatorio.', 'success');

        // Navegar a citas
        setTimeout(() => {
            appState.navigationStack = [];
            navigateTo('appointmentsPage');
        }, 1500);
    }, 2000);
}

// ========================================
// GESTIÓN DE CITAS
// ========================================

function cancelAppointment(button) {
    if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
        const card = button.closest('.appointment-card');
        card.style.opacity = '0.5';
        showToast('Cita cancelada exitosamente', 'success');
        
        setTimeout(() => {
            card.remove();
        }, 1000);
    }
}

function rescheduleAppointment(button) {
    showToast('Redirigiendo para reprogramar...', 'success');
    setTimeout(() => {
        navigateTo('servicePage');
    }, 1000);
}

// ========================================
// NOTIFICACIONES
// ========================================

function showNotifications() {
    showToast('No tienes notificaciones nuevas', 'success');
}

function showToast(message, type = 'success') {
    // Remover toast existente
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Crear nuevo toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Remover después de 3 segundos
    setTimeout(() => {
        toast.style.animation = 'slideDown 0.3s ease-out';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// ========================================
// BANNER PROMOCIONAL
// ========================================

function showPromoBanner() {
    // Verificar si ya se mostró hoy
    const today = new Date().toDateString();
    const lastShown = localStorage.getItem('promoBannerLastShown');
    
    if (lastShown === today) {
        return; // Ya se mostró hoy
    }

    // Crear y mostrar banner
    const banner = document.createElement('div');
    banner.className = 'promo-banner';
    banner.innerHTML = `
        <div class="promo-modal">
            <button class="promo-close" onclick="closePromoBanner()">×</button>
            <div class="promo-icon">💎</div>
            <h2 class="promo-title">¡Oferta Especial!</h2>
            <h3 class="promo-subtitle">Zylo Premium Experience</h3>
            <p class="promo-description">
                Obtén un <strong>30% de descuento</strong> en tu primer servicio premium. 
                Incluye corte personalizado, tratamiento capilar y styling profesional.
                <br><br>
                <strong>Válido solo por tiempo limitado</strong> para nuevos clientes VIP.
            </p>
            <button class="promo-cta" onclick="claimPromoOffer()">
                🎁 Reclamar Oferta Ahora
            </button>
        </div>
    `;
    
    document.body.appendChild(banner);
    
    // Marcar como mostrado hoy
    localStorage.setItem('promoBannerLastShown', today);
}

function closePromoBanner() {
    const banner = document.querySelector('.promo-banner');
    if (banner) {
        banner.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            banner.remove();
        }, 300);
    }
}

function claimPromoOffer() {
    closePromoBanner();
    showToast('¡Oferta aplicada! Descuento del 30% agregado a tu cuenta.', 'success');
    
    // Simular aplicación de descuento
    setTimeout(() => {
        navigateTo('servicePage');
    }, 1500);
}

// ========================================
// GENERACIÓN DE GRÁFICOS
// ========================================

function generateAppointmentsChart() {
    const chartContainer = document.getElementById('appointmentsChart');
    if (!chartContainer) return;
    
    const data = [
        { month: 'Jun', appointments: 2 },
        { month: 'Jul', appointments: 4 },
        { month: 'Aug', appointments: 6 },
        { month: 'Sep', appointments: 8 },
        { month: 'Oct', appointments: 3 },
        { month: 'Nov', appointments: 5 }
    ];
    
    const maxValue = Math.max(...data.map(d => d.appointments));
    const chartWidth = chartContainer.offsetWidth;
    const barWidth = (chartWidth / data.length) - 20;
    
    chartContainer.innerHTML = '';
    
    data.forEach((item, index) => {
        const barHeight = (item.appointments / maxValue) * 160;
        const leftPosition = index * (barWidth + 20) + 10;
        
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.cssText = `
            left: ${leftPosition}px;
            width: ${barWidth}px;
            height: ${barHeight}px;
        `;
        
        const label = document.createElement('div');
        label.className = 'chart-label';
        label.textContent = item.month;
        label.style.left = `${leftPosition + barWidth/2}px`;
        
        const value = document.createElement('div');
        value.className = 'chart-value';
        value.textContent = item.appointments;
        value.style.left = `${leftPosition + barWidth/2}px`;
        
        chartContainer.appendChild(bar);
        chartContainer.appendChild(label);
        chartContainer.appendChild(value);
    });
}

// ========================================
// MINI CALENDARIO
// ========================================

function generateMiniCalendar() {
    const calendar = document.getElementById('miniCalendar');
    if (!calendar) return;
    
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const todayDate = today.getDate();
    
    // Encabezados de días de la semana
    const weekdays = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
    weekdays.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.textContent = day;
        dayHeader.style.cssText = `
            font-size: 0.7rem;
            color: var(--text-secondary);
            text-align: center;
            font-weight: 600;
            padding: 0.25rem;
        `;
        calendar.appendChild(dayHeader);
    });
    
    // Obtener primer día del mes y número de días
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Celdas vacías para días antes del inicio del mes
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'mini-calendar-day';
        calendar.appendChild(emptyDay);
    }
    
    // Días del mes
    const appointmentDays = [15, 20, 25]; // Días con citas
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'mini-calendar-day';
        dayElement.textContent = day;
        
        if (day === todayDate) {
            dayElement.classList.add('today');
        }
        
        if (appointmentDays.includes(day)) {
            dayElement.classList.add('has-appointment');
        }
        
        calendar.appendChild(dayElement);
    }
}

// ========================================
// INICIALIZACIÓN DE COMPONENTES DEL DASHBOARD
// ========================================

function initializeDashboard() {
    // Generar gráficos y calendario solo en escritorio
    if (window.innerWidth >= 1024) {
        setTimeout(() => {
            generateAppointmentsChart();
            generateMiniCalendar();
        }, 100);
    }
}

// ========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ========================================

function initializeApp() {
    // Inicializar tema primero
    initializeTheme();
    
    // Establecer estado inicial del botón
    const continueBtn = document.getElementById('continueBtn');
    if (continueBtn) {
        continueBtn.style.opacity = '0.6';
    }

    // Agregar comportamiento de scroll suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
        });
    });

    // Manejar redimensionamiento de ventana
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            handleResponsiveLayout();
            initializeDashboard(); // Reinicializar dashboard al redimensionar
        }, 250);
    });

    // Configuración inicial de layout
    handleResponsiveLayout();
    
    // Inicializar componentes del dashboard
    initializeDashboard();
    
    // Mostrar banner promocional después de 2 segundos
    setTimeout(showPromoBanner, 2000);

    console.log('🚀 Zylo App Initialized Successfully!');
}

// ========================================
// MANEJO DE LAYOUT RESPONSIVO
// ========================================

function handleResponsiveLayout() {
    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
    const isDesktop = window.innerWidth >= 1024;

    // Mostrar/ocultar header de escritorio
    const desktopHeader = document.querySelector('.desktop-header');
    if (desktopHeader) {
        desktopHeader.style.display = isDesktop ? 'block' : 'none';
    }

    // Ajustar layouts de grid basado en tamaño de pantalla
    if (isDesktop) {
        document.body.classList.add('desktop-view');
        document.body.classList.remove('mobile-view', 'tablet-view');
    } else if (isTablet) {
        document.body.classList.add('tablet-view');
        document.body.classList.remove('mobile-view', 'desktop-view');
    } else {
        document.body.classList.add('mobile-view');
        document.body.classList.remove('tablet-view', 'desktop-view');
    }
}

// ========================================
// NAVEGACIÓN POR TECLADO
// ========================================

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && appState.navigationStack.length > 0) {
        goBack();
    }
});

// ========================================
// GESTOS TÁCTILES PARA MÓVIL
// ========================================

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
});

function handleSwipeGesture() {
    const swipeThreshold = 100;
    const swipeDistance = touchEndX - touchStartX;

    if (Math.abs(swipeDistance) > swipeThreshold) {
        if (swipeDistance > 0 && appState.navigationStack.length > 0) {
            // Swipe hacia la derecha - regresar
            goBack();
        }
    }
}

// ========================================
// INICIALIZACIÓN AL CARGAR EL DOM
// ========================================

document.addEventListener('DOMContentLoaded', initializeApp);

// ========================================
// API DE VISIBILIDAD DE PÁGINA
// ========================================

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        console.log('Página visible - actualizando datos...');
        // Aquí podrías actualizar datos de citas desde API
    }
});

// ========================================
// ANIMACIÓN ADICIONAL PARA fadeOut
// ========================================

const fadeOutKeyframes = `
@keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
}
`;

// Agregar keyframes al CSS si no existen
if (!document.querySelector('#fadeOutStyles')) {
    const style = document.createElement('style');
    style.id = 'fadeOutStyles';
    style.textContent = fadeOutKeyframes;
    document.head.appendChild(style);
}