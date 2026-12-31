<script setup lang="ts">
import { ref, computed } from 'vue'

import { supabase } from '../supabaseClient'

import AddPartMedal from '@/stores/AllMedal/AddPartMedal.vue';

const emit = defineEmits<{ (e: 'AddSuccess'): void, (e: 'update', part: any): void }>()
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null)


///////////////////////////////////////////////
//เปิดปิดmedal
const isIncreaseOpen = ref(false)

const openIncreaseModal = () => {
    isIncreaseOpen.value = true
}

const closeIncreaseModal = () => {
    isIncreaseOpen.value = false
}
/////////////////////////////////////////
//ฟอร์มทั่วไป

//const forShow = ref<any>()


const parts = ref<({ id: number, name: string, buy_price: number, quantity: number, stock_quantity: number, isOpenSelect: boolean }[])>([{ id: 0, name: '', buy_price: 0, quantity: 0, stock_quantity: 0, isOpenSelect: false }])
const notation = ref<string | null>()
//const query = ref<({ name: string, buy_price: number, quantity: number }[])>([])
//ref<any[]>([{ "id": 3, "name": "น้ำมันหล่อลื่น", "buy_price": 650, "quantity": 2, "notation": null, "created_at": "2026-12-30T14:05:01.163353+00:00", "part_type": "ของเหลวและสารหล่อลื่น" }]);

interface partNewDataForm {
    id: number, stock_quantity: number
}

const partTransactionButton = async () => {
    errorMessage.value = null
    successMessage.value = null
    /*const filterId0 = parts.value.filter((p) => p.id != 0)
    parts.value = filterId0*/
    //ทำโครงสร้างเพื่อส่งเข้าฐานข้อมูล
    //const newArr = parts.value.filter((x) => x !== parttarget);
    const newData: partNewDataForm[] = parts.value.map((p) => ({

        id: p.id, stock_quantity: p.quantity + p.stock_quantity

    }));
    //forShow.value = newData
    const { error } = await supabase

        .from('parts')
        .upsert(newData, { onConflict: 'id' })
        .select()


    if (error) {
        console.error('Error inserting part:', error)
        errorMessage.value = error.message
        return null
    }

    /*successMessage.value = 'บันทึกข้อมูลอะไหล่เรียบร้อยแล้ว'
    emit("AddSuccess")
    //emit("AddSuccessWithData", created)
    clearInputs()
    closeIncreaseModal()*/
    saveTransaction()
}

const saveTransaction = async () => {
    errorMessage.value = null
    successMessage.value = null

    //ทำโครงสร้างเพื่อส่งเข้าฐานข้อมูล
    //const newArr = parts.value.filter((x) => x !== parttarget);
    const newData: { part_id: number, part_name: string, price: number, quantity: number, notation: string | null | undefined }[] = parts.value.map((p) => ({

        part_id: p.id, part_name: p.name, price: p.buy_price, quantity: p.quantity, notation: notation.value

    }));
    //forShow.value = newData
    const { error } = await supabase

        .from('part_transaction')
        .insert(newData)


    if (error) {
        console.error('Error inserting part:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลอะไหล่เรียบร้อยแล้ว'
    emit("AddSuccess")
    //emit("AddSuccessWithData", created)
    clearInputs()
    closeIncreaseModal()

}
const clearInputs = () => {
    parts.value = [{ id: 0, name: '', buy_price: 0, quantity: 0, stock_quantity: 0, isOpenSelect: false }]
}

/////////////////////////////////////////////////////////////
//เพิ่มลดรายการ
const removeThisPart = (part: any) => {
    const newArr = parts.value.filter((x) => x !== part);
    //const targetIndex = parts.value.findIndex((x) => x !== part);
    parts.value = newArr
}
const addNewPart = () => {
    parts.value.push({ id: 0, name: '', buy_price: 0, quantity: 0, stock_quantity: 0, isOpenSelect: false })
}
/////////////////////////////////////////////////////////////
//ค้นหารายการอะไหล่

interface partForm {
    id: number, name: string, buy_price: number, stock_quantity: number, notation: string | null
}
const filterOutOfPartSearch = ref<number[]>([])
const openThisSelect = (part: { isOpenSelect: boolean }) => {
    part.isOpenSelect = true
}
const closeThisSelect = (part: { isOpenSelect: boolean }) => {
    part.isOpenSelect = false
}
const partSelectList = ref<({ id: number, name: string, buy_price: number, stock_quantity: number, notation: string | null }[])>([])
//{ id: 0, name: '', buy_price: 0, stock_quantity: 1, notation: null }

const inputQuery = (event: Event) => {
    //partSelectList.value[0]?.name = 
    searchQuery.value = (event.target as HTMLInputElement).value
    fetchParts()
}
const searchQuery = ref('')
let searchTimeout: number | undefined = 0
const isLoadingPart = ref(false)
const fetchParts = async () => {
    isLoadingPart.value = true
    errorMessage.value = null

    const q = searchQuery.value.trim()
    clearTimeout(searchTimeout)
    let query = supabase
        .from('parts')
        .select('id,name,buy_price,stock_quantity,notation')

    if (filterOutOfPartSearch.value.length > 0) {
        query = query.not('id', 'in', `(${filterOutOfPartSearch.value.join(',')})`)
    }
    if (q) {
        const filters = [
            `name.ilike.%${q}%`,
        ]
        query = query.or(filters.join(','))
    }
    searchTimeout = setTimeout(async () => {
        const { data, error } = await query.order('id', { ascending: false }).limit(10)

        isLoadingPart.value = false
        if (error) {
            console.error('Error fetching parts:', error)
            errorMessage.value = error.message
            return
        }
        const quantityMinus1Data: partForm[] = data.map((p) => ({
            id: p.id, name: p.name, buy_price: p.buy_price, stock_quantity: p.stock_quantity, notation: p.notation
        }));
        partSelectList.value = quantityMinus1Data ?? []
    }, 300)
}
////////////////////////////////////////////////////////////
//เลือกอะไหล่จากรายการ
const selectThisPart = (list: { id: number, name: string, buy_price: number, quantity: number, stock_quantity: number, isOpenSelect: boolean }, parttarget: { id: number, name: string, buy_price: number, stock_quantity: number }) => {
    list.id = parttarget.id
    list.name = parttarget.name
    list.buy_price = parttarget.buy_price
    if (list.quantity == 0) {
        list.quantity = 1
    }
    list.stock_quantity = parttarget.stock_quantity
    list.isOpenSelect = false

    const newArr = partSelectList.value.filter((x) => x !== parttarget);
    partSelectList.value = newArr
}
///////////////////////////////////////////////////////////////////
//เพิ่มอะไหล่ชิ้นใหม่
const AddPartMedalRef = ref<typeof AddPartMedal>()
const refForWaitingCreate = ref<any>()
const openAddPartMedal = (part: { id: number, name: string, buy_price: number }) => {
    AddPartMedalRef.value?.openAddMedalWithData(part)
    refForWaitingCreate.value = part
}

const getPartDataFromCreateNew = (partdata: { id: number, name: string, buy_price: number }) => {
    //errorMessage.value = partdata.name
    if (!refForWaitingCreate.value) return

    refForWaitingCreate.value.id = partdata.id
    refForWaitingCreate.value.name = partdata.name
    refForWaitingCreate.value.buy_price = partdata.buy_price
}
////////////////////////////////////////////////////////////
defineExpose({ openIncreaseModal })
</script>

<template>
    <!-- modal สำหรับเพิ่มรายชื่อลูกค้า -->
    <div v-if="isIncreaseOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80%"
        @click.self="closeIncreaseModal">
        <!-- ตัวกล่อง Modal -->

        <div class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <h3 class="text-lg font-bold">เพิ่ม / ลดอะไหล่</h3>
                <div>
                    <h1>{{ errorMessage }}</h1>
                    <h1 class="text-orange-500">{{ successMessage }}</h1>
                </div>

                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closeIncreaseModal">
                    ✕
                </button>
            </div>
            <form @submit.prevent="partTransactionButton" class="space-y-4">
                <table class="data-table w-full ">
                    <thead class="justify-items-start ">
                        <tr class=" "> <!--bg-[#f4f6fa] text-[#929dad]-->
                            <th class="font-light text-xs pr-1 pb-1 w-4/10 font-bold">อะไหล่</th>
                            <th class="font-light text-xs px-1 font-bold">ราคาซื้อ / หน่วย</th>
                            <th class="font-light text-xs px-1 font-bold">จำนวน (+ เพิ่ม / - ลด)</th>
                            <th class="font-light text-xs pl-1 w-1/10 font-bold"></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="p in parts" class="">
                            <td class="pr-1 pb-2 relativ">
                                <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                                    placeholder="กรอกชื่ออะไหล่" v-model="p.name" @focus="openThisSelect(p)"
                                    @input="inputQuery" @blur="closeThisSelect(p)" />
                                <div v-if="p.isOpenSelect"
                                    class="max-h-36 overflow-y-auto absolute mt-1 bg-white border border-[#e4e9f0] rounded-md shadow-lg z-20">
                                    <ul v-if="partSelectList.length > 0" class="divide-y divide-[#f0f2f6] text-sm">
                                        <li v-for="item in partSelectList">
                                            <button type="button"
                                                class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                                @mousedown.prevent="selectThisPart(p, item)">
                                                <h1>{{ item.name }} / {{ item.buy_price }} บาท /
                                                    {{ item.stock_quantity }} ชิ้น</h1>
                                                <h1>{{ item.notation }}</h1>
                                            </button>
                                        </li>

                                    </ul>
                                    <ul class="divide-y divide-[#f0f2f6] text-sm">
                                        <li>
                                            <button type="button"
                                                class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                                @mousedown.prevent="openAddPartMedal(p)">
                                                เพิ่มรายชื่ออะไหล่ใหม่
                                            </button>
                                        </li>
                                    </ul>

                                </div>
                            </td>

                            <td class="  px-1 pb-2">
                                <input type="number" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                                    placeholder="กรอกราคาซื้อ" v-model="p.buy_price" />
                            </td>
                            <td class=" px-1 pb-2">
                                <input type="number" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                                    placeholder="กรอกจำนวน" v-model="p.quantity" />
                            </td>

                            <td class="pl-1 pb-2 ">
                                <button
                                    class="bg-[#fff0f0] text-[#cf4e57] p-2 text-xs rounded-md cursor-pointer justify-self-center"
                                    @click="removeThisPart(p)">x</button>
                            </td>
                        </tr>
                        <tr class=""">

                            <td class="">
                                <div class=" row-actions"><button
                                class="bg-[#e5e5e5] text-[#637187] p-2 text-xs rounded-md cursor-pointer"
                                @click="addNewPart">＋ เพิ่มรายการอะไหล่อีกชนิด</button>
        </div>
        </td>
        </tr>
        </tbody>
        </table>
        <div class="col-start-1 col-span-2 mb-2">
            <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>
            <textarea class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm" placeholder="กรอกหมายเหตุเพิ่มเติม"
                v-model="notation" />
        </div>


        <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="rounded-lg border px-4 py-2 text-sm cursor-pointer"
                @click="closeIncreaseModal">
                ยกเลิก
            </button>
            <button type="submit" class="rounded-lg bg-[#3568e8] px-4 py-2 text-sm text-white cursor-pointer">
                บันทึก
            </button>
        </div>
        </form>
    </div>
    </div>
    <AddPartMedal ref="AddPartMedalRef" @AddSuccessWithData="getPartDataFromCreateNew" />
</template>