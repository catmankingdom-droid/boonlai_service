<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../stores/supabaseClient' // ปรับ Path ตามโปรเจกต์ของคุณ


const isLoading = ref(false);

const currentUser = ref<User | null>(null)

// ตรวจสอบบัญชีที่เครื่องจำไว้ทันทีเมื่อโหลดหน้าเว็บ
onMounted(async () => {
    // ดึง Session จาก Local Storage ที่เครื่องจำไว้
    const { data: { session }, error } = await supabase.auth.getSession()

    if (session) {
        currentUser.value = session.user
        console.log('เครื่องจำผู้ใช้คนนี้ไว้:', session.user.email)
        console.log('User ID (auth.uid()):', session.user.id)
    } else {
        console.log('เครื่องยังไม่ได้จำบัญชีใดไว้ (ยังไม่ Login)')
    }
})

const logout = async () => {
    isLoading.value = true
    const { error } = await supabase.auth.signOut({ scope: 'local' })

    isLoading.value = false
    if (error) {
        console.error('Error fetching customers:', error)
    } else {
        currentUser.value = null
    }
}
</script>

<template>
    <div class="p-6">
        <div v-if="currentUser">
            <h2 class="text-xl font-bold text-green-600">ยินดีต้อนรับกลับมา!</h2>
            <p>บัญชีที่ใช้งานอยู่: {{ currentUser.email }}</p>
            <button v-on:click="logout"
                class="py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md shadow-blue-500/25 transition duration-150 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-4">ออกจากระบบ</button>
        </div>
        <div v-else>
            <p class="text-red-500">กรุณาเข้าสู่ระบบก่อนใช้งาน</p>
        </div>
    </div>
</template>