import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue')
  },
  {
    path: '/',
    component: () => import('@/views/FrontLayout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/HomeView.vue')
      },
      {
        path: 'spots',
        name: 'Spots',
        component: () => import('@/views/SpotsView.vue')
      },
      {
        path: 'spots/:id',
        name: 'SpotDetail',
        component: () => import('@/views/SpotDetail.vue')
      },
      {
        path: 'foods',
        name: 'Foods',
        component: () => import('@/views/FoodsView.vue')
      },
      {
        path: 'foods/:id',
        name: 'FoodDetail',
        component: () => import('@/views/FoodDetail.vue')
      },
      {
        path: 'homestays',
        name: 'Homestays',
        component: () => import('@/views/HomestaysView.vue')
      },
      {
        path: 'homestays/:id',
        name: 'HomestayDetail',
        component: () => import('@/views/HomestayDetail.vue')
      },
      {
        path: 'routes',
        name: 'Routes',
        component: () => import('@/views/RoutesView.vue')
      },
      {
        path: 'routes/:id',
        name: 'RouteDetail',
        component: () => import('@/views/RouteDetail.vue')
      },
      {
        path: 'cultures',
        name: 'Cultures',
        component: () => import('@/views/CulturesView.vue')
      },
      {
        path: 'cultures/:id',
        name: 'CultureDetail',
        component: () => import('@/views/CultureDetail.vue')
      },
      {
        path: 'news',
        name: 'News',
        component: () => import('@/views/NewsView.vue')
      },
      {
        path: 'news/:id',
        name: 'NewsDetail',
        component: () => import('@/views/NewsDetail.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue')
      },
      {
        path: 'payment',
        name: 'Payment',
        component: () => import('@/views/Payment.vue')
      }
    ]
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/AdminLogin.vue')
  },
  {
    path: '/admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/AdminDashboard.vue')
      },
      {
        path: 'spots',
        name: 'SpotAdmin',
        component: () => import('@/views/admin/SpotAdmin.vue')
      },
      {
        path: 'foods',
        name: 'FoodAdmin',
        component: () => import('@/views/admin/FoodAdmin.vue')
      },
      {
        path: 'homestays',
        name: 'HomestayAdmin',
        component: () => import('@/views/admin/HomestayAdmin.vue')
      },
      {
        path: 'routes',
        name: 'RouteAdmin',
        component: () => import('@/views/admin/RouteAdmin.vue')
      },
      {
        path: 'cultures',
        name: 'CultureAdmin',
        component: () => import('@/views/admin/CultureAdmin.vue')
      },
      {
        path: 'news',
        name: 'NewsAdmin',
        component: () => import('@/views/admin/NewsAdmin.vue')
      },
      {
        path: 'users',
        name: 'UserAdmin',
        component: () => import('@/views/admin/UserAdmin.vue')
      },
      {
        path: 'orders',
        name: 'OrderAdmin',
        component: () => import('@/views/admin/OrderAdmin.vue')
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/AdminProfile.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const isAdminLoggedIn = localStorage.getItem('adminToken') === 'logged_in'
  const isUserLoggedIn = localStorage.getItem('userToken') === 'logged_in'

  // 设置页面标题
  if (to.path.startsWith('/admin')) {
    document.title = '乡村休闲旅游导览应用 - 管理后台'
  } else if (to.path === '/login' || to.path === '/register') {
    document.title = '乡村休闲旅游导览应用 - 用户登录'
  } else {
    document.title = '乡村休闲旅游导览应用'
  }

  if (to.path === '/admin/login') {
    if (isAdminLoggedIn) {
      next('/admin')
    } else {
      next()
    }
  } else if (to.path.startsWith('/admin')) {
    if (isAdminLoggedIn) {
      next()
    } else {
      next('/admin/login')
    }
  } else if (to.path === '/login') {
    if (isUserLoggedIn) {
      next('/profile')
    } else {
      next()
    }
  } else if (to.path === '/register') {
    if (isUserLoggedIn) {
      next('/profile')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
