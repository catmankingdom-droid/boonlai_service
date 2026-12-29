<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { User } from '@supabase/supabase-js'
import { RouterLink } from 'vue-router'
import { supabase } from '../stores/supabaseClient'

const isLoading = ref(true)
const isSigningOut = ref(false)
const currentUser = ref<User | null>(null)
const errorMessage = ref('')

const userInitials = computed(() => (currentUser.value?.email?.slice(0, 2) || 'U').toUpperCase())

onMounted(async () => {
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    errorMessage.value = error.message
    console.error('Error fetching user session:', error.message)
  } else {
    currentUser.value = session?.user ?? null
  }

  isLoading.value = false
})

const logout = async () => {
  isSigningOut.value = true
  errorMessage.value = ''

  const { error } = await supabase.auth.signOut({ scope: 'local' })

  isSigningOut.value = false
  if (error) {
    errorMessage.value = error.message
    console.error('Error signing out:', error.message)
    return
  }

  currentUser.value = null
}
</script>

<template>
  <section class="mx-auto max-w-[1600px] text-[#202b3c]">
    <header class="mb-5">
      <div>
        <h1 class="mb-1 text-xl leading-[1.5] font-semibold">สถานะผู้ใช้</h1>
        <p class="text-xs leading-[1.5] text-[#8792a5]">ข้อมูลบัญชีและสถานะการเข้าสู่ระบบ</p>
      </div>
    </header>

    <div
      v-if="errorMessage"
      class="mb-3.5 flex max-w-[650px] items-center gap-[9px] break-words rounded-[9px] border border-[#f4caca] bg-[#fff5f5] px-[13px] py-[11px] text-xs leading-[1.5] text-[#b94149]"
      role="alert"
    >
      <span
        class="grid size-[18px] flex-none place-items-center rounded-full bg-[#cf4e57] font-bold text-white"
        aria-hidden="true"
      >!</span>
      <span>{{ errorMessage }}</span>
    </div>

    <section class="max-w-[650px] rounded-xl border border-[#e9edf3] bg-white p-5 max-[600px]:p-4" aria-labelledby="account-heading">
      <div class="flex items-start justify-between gap-4 border-b border-[#e9edf3] pb-[18px] max-[600px]:flex-col">
        <div>
          <h2 id="account-heading" class="mb-[5px] text-sm leading-[1.5] font-semibold">บัญชีผู้ใช้</h2>
          <p class="text-xs leading-[1.5] text-[#8792a5]">ข้อมูลบัญชีที่กำลังใช้งานในระบบ</p>
        </div>
        <span
          v-if="!isLoading"
          class="inline-flex shrink-0 items-center gap-[7px] rounded-full px-[10px] py-[5px] text-[11px]"
          :class="currentUser ? 'bg-[#e5f7ef] text-[#18875f]' : 'bg-[#fff4df] text-[#a87520]'"
        >
          <span class="size-[7px] rounded-full bg-current"></span>
          {{ currentUser ? 'เข้าสู่ระบบแล้ว' : 'ยังไม่ได้เข้าสู่ระบบ' }}
        </span>
      </div>

      <div v-if="isLoading" class="flex flex-col items-center px-4 pb-5 pt-8 text-center text-xs leading-[1.5] text-[#8792a5]" role="status">
        <span
          class="mb-3 size-6 animate-spin rounded-full border-[3px] border-[#e9edf3] border-t-[#3568e8]"
          aria-hidden="true"
        ></span>
        กำลังตรวจสอบสถานะบัญชี...
      </div>

      <template v-else-if="currentUser">
        <div class="flex items-center gap-[13px] py-5">
          <div
            class="grid size-[46px] flex-none place-items-center rounded-[13px] bg-[#eaf0ff] text-[17px] font-semibold text-[#3568e8]"
            aria-hidden="true"
          >{{ userInitials }}</div>
          <div class="grid min-w-0 gap-1">
            <strong class="break-all text-[13px] font-semibold">{{ currentUser.email }}</strong>
            <span class="text-[11px] text-[#8792a5]">บัญชีผู้ใช้งาน</span>
          </div>
        </div>

        <dl class="m-0 border-t border-[#e9edf3]">
          <div class="grid grid-cols-[110px_minmax(0,1fr)] gap-3 border-b border-[#e9edf3] py-3 text-xs leading-[1.5] max-[600px]:grid-cols-[75px_minmax(0,1fr)]">
            <dt class="text-[#8792a5]">อีเมล</dt>
            <dd class="m-0 min-w-0 break-all">{{ currentUser.email || 'ไม่มีข้อมูล' }}</dd>
          </div>
          <div class="grid grid-cols-[110px_minmax(0,1fr)] gap-3 border-b border-[#e9edf3] py-3 text-xs leading-[1.5] max-[600px]:grid-cols-[75px_minmax(0,1fr)]">
            <dt class="text-[#8792a5]">User ID</dt>
            <dd class="m-0 min-w-0 break-all font-mono text-[11px] text-[#66748a]">{{ currentUser.id }}</dd>
          </div>
        </dl>

        <div class="flex justify-end pt-[18px]">
          <button
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-[#fff0f0] px-[15px] py-[10px] text-xs leading-[1.5] text-[#cf4e57] transition duration-150 hover:-translate-y-px hover:brightness-95 disabled:cursor-wait disabled:opacity-[0.65]"
            type="button"
            :disabled="isSigningOut"
            @click="logout"
          >
            <span aria-hidden="true">↪</span>
            {{ isSigningOut ? 'กำลังออกจากระบบ...' : 'ออกจากระบบ' }}
          </button>
        </div>
      </template>

      <div v-else class="flex flex-col items-center px-4 pb-5 pt-8 text-center text-xs leading-[1.5] text-[#8792a5]">
        <div
          class="mb-3 grid size-[46px] flex-none place-items-center rounded-[13px] bg-[#eaf0ff] text-[17px] font-semibold text-[#3568e8]"
          aria-hidden="true"
        >♙</div>
        <h3 class="mb-1 text-sm leading-[1.5] font-semibold text-[#202b3c]">ไม่มีบัญชีที่เข้าสู่ระบบ</h3>
        <p class="mb-4">เข้าสู่ระบบเพื่อใช้งานข้อมูลและฟังก์ชันของอู่</p>
        <RouterLink
          to="/userlogin"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3568e8] px-[15px] py-[10px] text-xs leading-[1.5] text-white no-underline transition duration-150 hover:-translate-y-px hover:bg-[#2f5dcc] hover:brightness-95"
        >เข้าสู่ระบบ</RouterLink>
      </div>
    </section>
  </section>
</template>
