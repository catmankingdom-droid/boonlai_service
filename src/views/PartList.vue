<script setup lang="ts">
import { ref, onMounted } from 'vue'

import { supabase } from '../stores/supabaseClient'
import AddPartMedal from '@/stores/AllMedal/AddPartMedal.vue';
import PartInfoMedal from '@/stores/AllMedal/PartInfoMedal.vue';
import IncreasePartValueMedal from '@/stores/AllMedal/IncreasePartValueMedal.vue';

const isLoading = ref(false);

const parts = ref<any[]>([]);
const errorMessage = ref<string | null>(null);

const searchQuery = ref('')
let searchTimeout: number | undefined = 0

const fetchParts = async () => {
    isLoading.value = true

    errorMessage.value = null

    const q = searchQuery.value.trim()
    clearTimeout(searchTimeout)
    let query = supabase
        .from('parts')
        .select('*')

    if (q) {
        const filters = [
            `name.ilike.%${q}%`,
            `part_type.ilike.%${q}%`,
            `notation.ilike.%${q}%`,
        ]
        query = query.or(filters.join(','))
    }
    searchTimeout = setTimeout(async () => {
        const { data, error } = await query.order('id', { ascending: false }).limit(10)

        isLoading.value = false
        if (error) {
            console.error('Error fetching parts:', error)
            errorMessage.value = error.message
            return
        }

        parts.value = data ?? []
    }, 300)
}
/////////////////////////////////////////////
//ประเภทอะไหล่
const part_typeList = ref(['ของเหลวและสารหล่อลื่น', 'ไส้กรอง', 'ระบบเครื่องยนต์และจุดระเบิด', 'ระบบระบายความร้อน', 'ระบบเบรก', 'ระบบช่วงล่างและบังคับเลี้ยว', 'ระบบส่งกำลังและเพลาขับ', 'ระบบปรับอากาศ', 'ระบบไฟฟ้าและแบตเตอรี่', 'อะไหล่ตัวถังและภายนอก']
)
//////////////////////////////////////////////
//การเพิ่มอะไหล่ชนิดใหม่
const AddPartMedalRef = ref<typeof AddPartMedal>()
const openAddPartMedal = () => {
    AddPartMedalRef.value?.openAddPartModal()
}
////////////////////////////////////////////////
//ดูข้อมูลอะไหล่
const PartInfoMedalRef = ref<typeof PartInfoMedal>()
const openPartInfoMedal = (part: any) => {
    PartInfoMedalRef.value?.OpenInfoFromPartList(part)
}

const UpdatePart = (part: any) => {
    if (!part?.id) return

    parts.value = parts.value.map((p) =>
        p.id === part.id ? part : p
    )

}
///////////////////////////////////////////////////
//เพิ่มจำนวนของ
const IncreasePartValueMedalRef = ref<typeof IncreasePartValueMedal>()

const openIncreaseMedal = () => {
    IncreasePartValueMedalRef.value?.openIncreaseModal()
}
//////////////////////////////////////////////
// สั่งให้ดึงข้อมูลทันทีเมื่อคอมโพเนนต์ถูกโหลดขึ้นมาแสดงผล
onMounted(() => {
    fetchParts()
})
////////////////////////////////////////////////

</script>

<template>
    <main>
        <div class="m-6">
            <div class="flex justify-between mb-5">
                <div class="">
                    <h2 class="text-lg font-bold">อะไหล่และสินค้า</h2>
                    <p class="text-xs">ประเภทอะไหล่ ราคาซื้อ และจำนวนคงเหลือ</p>
                </div>
                <div>
                    <div>{{ errorMessage }}</div>
                </div>
                <button class="justify-self-end bg-[#3568e8] border px-4 rounded-xl text-white  cursor-pointer"
                    @click="openAddPartMedal">＋
                    เพิ่มอะไหล่ชนิดใหม่
                </button>
            </div>
            <div class="text-center border-blue-500 md:border-green-500">
                <div class="panel  bg-white border rounded-xl border-[#e9edf3] p-5">

                    <div class="toolbar  flex justify-center mb-4 gap-4">
                        <div class="search  w-full ">
                            <input id="cq" placeholder="ค้นหาชื่อหรือประเภทอะไหล่..." @input="fetchParts" type="text"
                                v-model="searchQuery" class="w-full p-2 rounded-md border-[#e4e9f0] border">

                        </div>
                        <button class="cursor-pointer p-3 text-xs w-1/5  rounded-md bg-[#eef2f8]"
                            @click="openIncreaseMedal">＋
                            เพิ่ม/ลดอะไหล่ที่มีอยู่</button>
                    </div>
                    <div id="customerRows ">
                        <div class="table-wrap text-left">
                            <table class="data-table w-full ">
                                <thead class="justify-items-start">
                                    <tr class="bg-[#f4f6fa] ">
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ชื่อ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ประเภทอะไหล่</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ราคาซื้อ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">จำนวนของในสต็อก</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">หมายเหตุ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="p in parts" :key="p.id"
                                        class="hover:bg-[#f4f6fa] border-b border-b-[#f0f2f6]">
                                        <td class=" p-3 text-xs"><b>{{ p.name }}</b></td>
                                        <td class=" p-3 text-xs">{{ p.part_type }}</td>
                                        <td class=" p-3 text-xs">{{ p.buy_price }} บาท</td>
                                        <td class=" p-3 text-xs">{{ p.stock_quantity }} ชิ้น</td>
                                        <td class=" p-3 text-xs">{{ p.notation != null ? p.notation : "-" }}
                                        </td>
                                        <td class="">
                                            <div class="row-actions"><button
                                                    class="bg-[#e5e5e5] text-[#637187] p-2 text-xs rounded-md cursor-pointer"
                                                    @click="openPartInfoMedal(p)">ดูรายละเอียด</button></div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>

        </div>
        <!--<header class="h-1/6 grid grid-cols-7 gap-4">
            <div class="text-center content-center h-1/2 self-center col-start-1 border-2 border-gray-400 rounded-lg">
                <h1 v-show="isLoading">กำลังโหลด</h1>
                <h1 v-show="!isLoading">โหลดเสร็จแล้ว</h1>
            </div>
            <div class="text-center content-center h-full col-start-4">
                <h1>คลังอุปกรณ์</h1>
            </div>

            <div class="text-center content-center h-1/2 self-center col-start-7 border-2 border-gray-400 rounded-lg">
                <h1 v-on:click="isFilter = !isFilter">การกรองผลลัพธ์</h1>
            </div>
        </header>
        <div v-show="isFilter" :class="[isFilter ? 'h-9/12' : 'h-0/12']">
            <div class="text-center border-blue-500 md:border-green-500">
                <h1>ตัวเลือกการกรอง</h1>
            </div>

        </div>

        <hr>
        <div :class="[isFilter ? 'h-1/12' : 'h-10/12']">
            <div class="text-center border-blue-500 md:border-green-500 m-4">
                <h1>ข้อมูล</h1>-->
        <!-- From Uiverse.io by Deri-Kurniawan -->
        <!-- <div class="flex flex-row gap-2" v-show="isLoading">
                    <div class="flex flex-col gap-2">
                        <div class="animate-pulse bg-gray-300 w-36 h-5 rounded-full"></div>
                    </div>
                </div>

                <ul class="grid grid-cols-3 gap-4">
                    <li v-for="p in parts" :key="p.id" class="border-2 border-gray-400 rounded-lg">
                        {{ p.name }} ({{ p.stock_quantity }})
                    </li>
                </ul>
            </div>

        </div>-->
    </main>
    <AddPartMedal ref="AddPartMedalRef" @AddSuccess="fetchParts" />
    <PartInfoMedal ref="PartInfoMedalRef" @update="UpdatePart" />
    <IncreasePartValueMedal ref="IncreasePartValueMedalRef" />
</template>