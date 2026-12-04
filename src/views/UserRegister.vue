<script setup>
import { ref } from 'vue'
// นำเข้า supabase client จากไฟล์ตั้งค่าของคุณ
import { useRouter } from 'vue-router'
import { supabase } from '../stores/supabaseClient'

const router = useRouter()

// Form States
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// ฟังก์ชันสมัครสมาชิกผ่าน Supabase Auth
const handleRegister = async () => {
    // ตรวจสอบความครบถ้วนของข้อมูล
    if (!email.value || !password.value || !confirmPassword.value) {
        errorMessage.value = 'กรุณากรอกข้อมูลให้ครบถ้วน'
        return
    }

    // ตรวจสอบว่ารหัสผ่านทั้งสองช่องตรงกันหรือไม่
    if (password.value !== confirmPassword.value) {
        errorMessage.value = 'รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน'
        return
    }

    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''

    try {
        // เรียกใช้งาน Supabase Auth signUp API[cite: 1, 2]
        const { data, error } = await supabase.auth.signUp({
            email: email.value,
            password: password.value
        })
        //supabase.auth.signInWithPassword
        if (error) throw error

        successMessage.value = 'สมัครสมาชิกสำเร็จ! กรุณาตรวจสอบอีเมลเพื่อยืนยันตัวตน (หากเปิดใช้งานระบบ Email Confirmation)'
        console.log('Sign up success:', data)

        // หน่วงเวลาเล็กน้อยแล้วพากลับไปหน้า Login
        setTimeout(() => {
            router.push('/userregister')
        }, 3000)

    } catch (err) {
        console.error('Sign up error:', err)
        // แปลข้อความ Error ยอดฮิตเป็นภาษาไทย
        if (err.message.includes('User already registered')) {
            errorMessage.value = 'อีเมลนี้ถูกใช้งานในระบบแล้ว'
        } else if (err.message.includes('Password should be at least')) {
            errorMessage.value = 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษรขึ้นไป'
        } else {
            errorMessage.value = err.message || 'เกิดข้อผิดพลาด ไม่สามารถสมัครสมาชิกได้'
        }
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <!-- Card Container -->
        <div class="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 p-8">

            <!-- Header Section -->
            <div class="text-center mb-8">
                <div
                    class="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl mb-3 shadow-inner">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24"
                        stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                </div>
                <h2 class="text-2xl font-bold text-slate-800">สร้างบัญชีผู้ใช้งานใหม่</h2>
                <p class="text-sm text-slate-500 mt-1">ลงทะเบียนเพื่อเข้าใช้งานระบบบริหารอู่ซ่อมรถยนต์[cite: 1, 2]</p>
            </div>

            <!-- Alert: Error Message -->
            <div v-if="errorMessage"
                class="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg flex items-center gap-3 text-red-700 text-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ errorMessage }}</span>
            </div>

            <!-- Alert: Success Message -->
            <div v-if="successMessage"
                class="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg flex items-center gap-3 text-green-700 text-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>{{ successMessage }}</span>
            </div>

            <!-- Register Form -->
            <form @submit.prevent="handleRegister" class="space-y-4">

                <!-- Input: Email -->
                <div>
                    <label class="block text-sm font-semibold text-slate-700 mb-1">อีเมลผู้ใช้งาน</label>
                    <div class="relative">
                        <div
                            class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                            </svg>
                        </div>
                        <input v-model.trim="email" type="email" placeholder="mechanic@garage.com" required
                            class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition" />
                    </div>
                </div>

                <!-- Input: Password -->
                <div>
                    <label class="block text-sm font-semibold text-slate-700 mb-1">รหัสผ่าน</label>
                    <div class="relative">
                        <div
                            class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="••••••••"
                            required
                            class="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition" />
                    </div>
                </div>

                <!-- Input: Confirm Password -->
                <div>
                    <label class="block text-sm font-semibold text-slate-700 mb-1">ยืนยันรหัสผ่าน</label>
                    <div class="relative">
                        <div
                            class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <input v-model="confirmPassword" :type="showPassword ? 'text' : 'password'"
                            placeholder="••••••••" required
                            class="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition" />
                        <!-- ปุ่มแสดง / ซ่อนรหัสผ่าน -->
                        <button type="button" @click="showPassword = !showPassword"
                            class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                            <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none"
                                viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none"
                                viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.018 10.018 0 014.122-.963c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m-1.31-1.31a3 3 0 00-4.243-4.243m4.242 4.242L3 3l18 18" />
                            </svg>
                        </button>
                    </div>
                </div>

                <!-- Submit Button -->
                <button type="submit" :disabled="loading"
                    class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md shadow-blue-500/25 transition duration-150 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-4">
                    <svg v-if="loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg"
                        fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4">
                        </circle>
                        <path class="opacity-75" fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                        </path>
                    </svg>
                    <span>{{ loading ? 'กำลังสมัครสมาชิก...' : 'ลงทะเบียน' }}</span>
                </button>

            </form>

            <!-- Footer / Link ไปหน้า Login -->
            <div class="mt-6 text-center text-sm text-slate-500">
                มีบัญชีอยู่แล้ว?
                <router-link to="/userlogin" class="text-blue-600 font-semibold hover:underline">
                    เข้าสู่ระบบ
                </router-link>
            </div>

        </div>
    </div>
</template>