import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { supabase } from '../stores/supabaseClient.ts'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true }
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),

    },
    {
      path: '/customerlist',
      name: 'customerlist',
      component: () => import('../views/CustomerList.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/addcustomer',
      name: 'addcustomer',
      component: () => import('../views/AddCustomer.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/carlist',
      name: 'carlist',
      component: () => import('../views/CarList.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/addcar',
      name: 'addcar',
      component: () => import('../views/AddCar.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/partlist',
      name: 'partlist',
      component: () => import('../views/PartList.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/addpart',
      name: 'addpart',
      component: () => import('../views/AddPart.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/repairform',
      name: 'repairform',
      component: () => import('../views/RepairForm.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/userstatus',
      name: 'userstatus',
      component: () => import('../views/UserStatus.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/userregister',
      name: 'userregister',
      component: () => import('../views/UserRegister.vue'),
    },
    {
      path: '/userlogin',
      name: 'userlogin',
      component: () => import('../views/UserLogin.vue'),
    },
    {
    path: '/customers/:id',
    name: 'customer-detail',
    component: () => import('../views/SingleInfo/CustomerInfo.vue'),
    props: true, // ช่วยให้รับ id เป็น prop ได้สะดวกขึ้น (หรืออ่านผ่าน route.params.id ก็ได้)
}
,
    {
    path: '/vehicle/:id',
    name: 'vehicle-detail',
    component: () => import('../views/SingleInfo/VehicleInfo.vue'),
    props: true, // ช่วยให้รับ id เป็น prop ได้สะดวกขึ้น (หรืออ่านผ่าน route.params.id ก็ได้)
}
  ],
})

router.beforeEach(async (to) => {
  // ดึง Session ปัจจุบันจาก Supabase
  const { data: { session } } = await supabase.auth.getSession()

  // ตรวจสอบว่าหน้าที่ผู้ใช้กำลังจะไป ต้องล็อกอินก่อนหรือไม่ (เช็กจาก meta ที่เราตั้งไว้)
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth && !session) {
    // ถ้าหน้านั้นต้องล็อกอิน แต่ตรวจไม่พบ Session ให้ดีดกลับไปหน้า Login ('userlogin')
    return { name: 'userlogin' }
  }
})

export default router
