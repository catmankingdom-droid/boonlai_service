<script setup lang="ts">
import { ref } from 'vue'

import { supabase } from '../supabaseClient'
import AddPartMedal from './AddPartMedal.vue';
//import { useRouter } from 'vue-router'
//import { F } from 'vue-router/dist/index-D7ja2BKs.js';


const emit = defineEmits<{
    (e: 'update', part: any): void
}>()
////////////////////////////////////////////////////////////////
//เปิดปิด modal
const isPartInfoOpen = ref(false)

const openPartInfoModal = () => {
    isPartInfoOpen.value = true
}

const closePartInfoModal = () => {
    isPartInfoOpen.value = false
}
////////////////////////////////////////////////////////
//จัดการข้อมูลลูกค้า
const part = ref<({ id: number, name: string, buy_price: number, stock_quantity: number, part_type: string, notation: string | null })>()

const OpenInfoFromPartList = (getpart: any) => {
    openPartInfoModal()

    part.value = getpart
}
//////////////////////////////////////////////////////
//การเพิ่มข้อมูลรถ

///////////////////////////////////////////////////////
//การแก้ไขข้อมูลลูกค้า
const EditPartMedalRef = ref<typeof AddPartMedal>()

const openEditPartModal = () => {
    EditPartMedalRef.value?.openEditPartModal(part.value)
}

const UpdatePartData = (getPart: any) => {
    part.value = getPart
    emit('update', part.value)
}
//////////////////////////////////////////////////////
//เปิดด้วย CustomerId

//////////////////////////////////////////////////////
defineExpose({ OpenInfoFromPartList })
</script>
<template>

    <div v-if="isPartInfoOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80% "
        @click.self="closePartInfoModal">
        <!-- ตัวกล่อง Modal -->
        <div
            class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left max-h-4/5 overflow-y-auto my-2 space-y-2">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <div>
                    <div class="flex">
                        <h3 class="text-lg font-bold">ข้อมูลลูกค้า · {{ part?.name }}</h3>
                    </div>
                    <div class="modal-sub text-xs text-gray-400">รายละเอียดลูกค้า รถยนต์ที่เป็นเจ้าของ และประวัติใบซ่อม
                    </div>
                </div>
                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closePartInfoModal">
                    ✕
                </button>
            </div>
            <!--///////////////////////////////////////////////// ข้อมูลลูกค้า /////////////////////////////////////////////////-->
            <form @submit.prevent="" class="space-y-4">
                <div class=" grid grid-col-2 gap-4  mb-4 mt-2">

                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ชื่ออะไหล่</label>
                        <b type="text" class="w-full text-sm">{{ part?.name
                        }}</b>
                    </div>
                    <!-- const part = ref<({ id: number, name: string, buy_price: number, stock_quantity: number, part_type: string, notation: string | null })>() -->
                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ประเภทอะไหล่</label>

                        <b class="w-full text-sm">{{
                            part?.part_type }}</b>
                    </div>
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ราคาซื้อ</label>

                        <b class="w-full text-sm">{{
                            part?.buy_price }}</b>
                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">จำนวนของที่มี</label>

                        <b class="w-full text-sm">{{
                            part?.stock_quantity }}</b>
                    </div>
                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>

                        <b class="w-full text-sm">{{
                            part?.notation }}</b>
                    </div>

                </div>

                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" class="rounded-lg border px-4 py-2 text-sm cursor-pointer"
                        @click="closePartInfoModal">
                        ยกเลิก
                    </button>
                    <button type="submit" class="rounded-lg bg-[#3568e8] px-4 py-2 text-sm text-white cursor-pointer"
                        @click="openEditPartModal">
                        แก้ไขข้อมูล
                    </button>
                </div>
            </form>
        </div>
    </div>
    <AddPartMedal ref="EditPartMedalRef" @update="UpdatePartData" />
</template>