<script setup lang="ts">
import { ref, onMounted } from 'vue'

import { supabase } from '../stores/supabaseClient'
import { useRouter } from 'vue-router'

const router = useRouter()

const formatDateDDMMYYYY = (isoString: string, timeZone = 'Asia/Bangkok'): string => {
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) {
        return ''
    }

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone,
    }).format(date)
}
const isFilter = ref(false);
const isLoading = ref(false);

const repairs = ref<any[]>([]);
const errorMessage = ref<string | null>(null);
const fetchCustomers = async () => {
    isLoading.value = true
    const { data, error } = await supabase
        .from('repairs')
        .select('*')

    isLoading.value = false
    if (error) {
        console.error('Error fetching repairs:', error)
        errorMessage.value = error.message
    } else {
        repairs.value = data
    }
}

// สั่งให้ดึงข้อมูลทันทีเมื่อคอมโพเนนต์ถูกโหลดขึ้นมาแสดงผล
onMounted(() => {
    fetchCustomers()
})

const openCustomerDetail = (repaiId: number) => {
    router.push({
        name: 'customer-detail',
        params: { id: repaiId },
    })
}
</script>

<template>
    <main>
        <header class="h-2/12 grid grid-cols-7 gap-4 m-4">
            <div class="text-center content-center h-1/2 self-center col-start-1 border-2 border-gray-400 rounded-lg">
                <h1 v-show="isLoading">กำลังโหลด</h1>
                <h1 v-show="!isLoading">โหลดเสร็จแล้ว</h1>
            </div>
            <div class="text-center content-center h-full col-start-4">
                <h1>รายการซ่อมทั้งหมด</h1>
            </div>

            <!--<div class="text-center content-center h-1/2 self-center col-start-7 border-2 border-gray-400 rounded-lg">
                <h1 v-on:click="isFilter = !isFilter">การกรองผลลัพธ์</h1>
            </div>-->
        </header>
        <div v-show="isFilter" :class="[isFilter ? 'h-9/12' : 'h-0/12']">
            <div class="text-center border-blue-500 md:border-green-500">
                <h1>ตัวเลือกการกรอง</h1>
            </div>

        </div>

        <hr>
        <div :class="[isFilter ? 'h-1/12' : 'h-10/12']">
            <div class="text-center border-blue-500 md:border-green-500 m-4">
                <h1>ข้อมูล</h1>
                <!-- From Uiverse.io by Deri-Kurniawan -->
                <div class="flex flex-row gap-2" v-show="isLoading">
                    <div class="flex flex-col gap-2">
                        <div class="animate-pulse bg-gray-300 w-36 h-5 rounded-full"></div>
                    </div>
                </div>

                <ul class="grid grid-cols-3 gap-4">
                    <li v-for="r in repairs" :key="r.id" class="border-2 border-gray-400 rounded-lg" :class="r.status === 'กำลังซ่อม'
                        ? 'bg-red-100'
                        : r.status === 'ซ่อมเสร็จแล้ว'
                            ? 'bg-yellow-100'
                            : r.status === 'อยู่ในคิว'
                                ? 'bg-gray-100'
                                : 'bg-green-100'
                        ">>
                        <span>{{ formatDateDDMMYYYY(r.created_at) }} ({{ r.status }})</span>
                        <div @click="openCustomerDetail(r.id)">กด</div>
                    </li>
                </ul>
            </div>

        </div>
    </main>
</template>
<style scoped></style>