<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '../stores/supabaseClient'

const carInQueue = ref()


const checkCustomerExists = async () => {
  carInQueue.value = "กำลังโหลด"
  const { count, error } = await supabase
    .from('repairs')
    .select('*', { count: 'exact', head: true }) // ขอแค่จำนวนแถว ไม่เอาข้อมูลจริง
    .or('status.eq.อยู่ในคิว,status.eq.กำลังซ่อม') // เงื่อนไข: คอลัมน์ phone_num เท่ากับ...

  if (error) {
    console.error('เกิดข้อผิดพลาด:', error.message)
    return
  }
  if (count != null) {
    if (count > 0) {
      carInQueue.value = count
      console.log('มีข้อมูลนี้อยู่ในระบบแล้ว')
    } else {
      carInQueue.value = 0
      console.log('ยังไม่มีข้อมูลนี้ในระบบ สามารถเพิ่มใหม่ได้')
    }
  }
}

onMounted(() => {
  checkCustomerExists()

})
</script>

<template>
  <main>
    <div>
      <div class="pl-4 m-4">
        <div class="flex gap-4">
          <div class="grid w-1/5">
            <div class="flex place-content-center">
              <div class="text-center text-2xl">รถในคิว</div>
              <div v-on:click="checkCustomerExists()" class="border-2 border-purple-600">กดเพื่อรีเฟรช</div>
            </div>
            <div
              class="w-full aspect-square bg-neutral-400 border-4 border-purple-600 rounded-lg flex items-center justify-center text-3xl text-black">
              {{ carInQueue }}
            </div>
          </div>
          <div class="grid w-1/5">
            <div class="text-center text-2xl">กำไร</div>
            <div
              class="w-full aspect-square bg-neutral-400 border-4 border-purple-600 rounded-lg flex items-center justify-center text-3xl text-black">
              logo
            </div>
          </div>
        </div>
        <br>
        <div
          class="h-80 w-180 bg-neutral-400 border-4 border-purple-600 rounded-lg flex items-center justify-center text-3xl text-black ">
          graph infomation
        </div>
      </div>
    </div>
  </main>
</template>
