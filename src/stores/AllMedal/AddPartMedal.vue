<script setup lang="ts">
import { ref, computed } from 'vue'

import { supabase } from '../supabaseClient'

const emit = defineEmits<{ (e: 'AddSuccess'): void, (e: 'AddSuccessWithData', created: CreatedPart): void, (e: 'update', part: any): void }>()
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null)

const submitForm = () => {
    //errorMessage.value = "ก่อนif"
    if (isEdit.value) {
        //errorMessage.value = "isEdit.value เป็นจริง"
        EditButton()
    } else {
        //errorMessage.value = "isEdit.value เป็นเท็จ"
        partAddButton()
    }
}
///////////////////////////////////////////////
//เปิดปิดmedal
const isAddPartOpen = ref(false)

const openAddPartModal = () => {
    isAddPartOpen.value = true
}

const closeAddPartModal = () => {
    isAddPartOpen.value = false
}
/////////////////////////////////////////
//ฟอร์มทั่วไป
const partName = ref("")
const buy_price = ref(0)
const stock_quantity = ref(0)
const part_type = ref('')
const notation = ref('')

const part_typeList = ref(['ของเหลวและสารหล่อลื่น', 'ไส้กรอง', 'ระบบเครื่องยนต์และจุดระเบิด', 'ระบบระบายความร้อน', 'ระบบเบรก', 'ระบบช่วงล่างและบังคับเลี้ยว', 'ระบบส่งกำลังและเพลาขับ', 'ระบบปรับอากาศ', 'ระบบไฟฟ้าและแบตเตอรี่', 'อะไหล่ตัวถังและภายนอก'])
const isSelectType = ref(false)
const openSelecttype = () => {
    isSelectType.value = true
}

const closeSelecttype = () => {
    isSelectType.value = false
}

const selectType = (selectedType: string) => {
    part_type.value = selectedType
    isSelectType.value = false
}
const selectTypeList = computed(() => {
    const keyword = part_type.value.trim().toLowerCase()
    if (!keyword) return part_typeList.value
    return part_typeList.value.filter((item) => item.toLowerCase().includes(keyword))
})

export interface PartFormData {
    name: string
    buy_price: number
    stock_quantity: number
    part_type: string
    notation: string | null
}

export interface CreatedPart extends PartFormData {
    id: number
}
const getPayload = (): PartFormData => ({
    name: partName.value.trim(),
    buy_price: buy_price.value,
    stock_quantity: stock_quantity.value,
    part_type: part_type.value.trim(),
    notation: notation.value.trim() || null,
})
const clearInputs = () => {
    partName.value = ''
    buy_price.value = 0
    stock_quantity.value = 0
    part_type.value = ''
    notation.value = ''
}

const partAddButton = async () => {
    errorMessage.value = null
    successMessage.value = null

    const { data, error } = await supabase
        .from('parts')
        .insert(getPayload())
        .select()
        .single()


    if (error) {
        console.error('Error inserting part:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลอะไหล่เรียบร้อยแล้ว'
    const created: CreatedPart = {
        ...(data as Omit<CreatedPart, 'id'>),
        id: data.id,
    }
    emit("AddSuccess")
    emit("AddSuccessWithData", created)
    clearInputs()
    closeAddPartModal()

}
////////////////////////////////////
//โหมดแก้ไชข้อมูล
const isEdit = ref(false)
const oldPartData = ref<({ id: number, name: string, buy_price: number, stock_quantity: number, part_type: string, notation: string | null })>()
const openEditPartModal = (getPart: any) => {
    isEdit.value = true
    openAddPartModal()
    oldPartData.value = getPart

    /*
    const partName = ref("")
    const buy_price = ref(0)
    const stock_quantity = ref(0)
    const part_type = ref('')
    const notation = ref('')
    */
    partName.value = getPart.name
    part_type.value = getPart.part_type
    buy_price.value = getPart.buy_price
    stock_quantity.value = getPart.stock_quantity
    notation.value = getPart.notation
}

const EditButton = async () => {
    //errorMessage.value = "140"
    if (!oldPartData.value?.id) return
    //errorMessage.value = "141"
    const updates: Record<string, string | number | null> = {}
    //errorMessage.value = "144"
    if (partName.value.trim() !== (oldPartData.value.name ?? '')) {
        updates.name = partName.value.trim()
    }
    //errorMessage.value = "148"
    if (part_type.value.trim() !== (oldPartData.value.part_type ?? '')) {
        updates.part_type = part_type.value.trim()
    }
    //errorMessage.value = "152"
    if (buy_price.value !== (oldPartData.value.buy_price ?? '')) {
        updates.buy_price = buy_price.value
    }
    //errorMessage.value = "156"
    if (stock_quantity.value !== (oldPartData.value.stock_quantity ?? '')) {
        updates.stock_quantity = stock_quantity.value
    }
    //errorMessage.value = "160"
    //errorMessage.value = "notation.value: "+notation.value
    if (notation.value !== (oldPartData.value.notation ?? '')) {
        updates.notation = "163"
        updates.notation = notation.value || null
    }
    //errorMessage.value = "164"
    if (Object.keys(updates).length === 0) {
        isEdit.value = false
        closeAddPartModal()
        return
    }
    //errorMessage.value = "170"
    const { data, error } = await supabase
        .from('parts')
        .update(updates)
        .eq('id', oldPartData.value.id)
        .select()
        .single()
    //errorMessage.value = "177"
    if (error) {
        console.error('Error updating parts:', error)
        errorMessage.value = error.message
        return
    }
    //errorMessage.value = "183"
    if (data) {
        emit('update', data)
    }

    closeAddPartModal()
}
//////////////////////////////////////////////////////
//เปิดการสร้างด้วยข้อมูล เอาไว้ใช้กับincreasePartValueMedal
const openAddMedalWithData = (partData: { name: string, buy_price: number }) => {
    openAddPartModal()
    /*
const partName = ref("")
const buy_price = ref(0)
const stock_quantity = ref(0)
const part_type = ref('')
const notation = ref('')
    */
    partName.value = partData.name
    buy_price.value = partData.buy_price
}
////////////////////////////////////////////////////////////
defineExpose({ openAddPartModal, openEditPartModal, openAddMedalWithData })
</script>
<template>
    <!-- modal สำหรับเพิ่มรายชื่อลูกค้า -->
    <div v-if="isAddPartOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80%"
        @click.self="closeAddPartModal">
        <!-- ตัวกล่อง Modal -->

        <div class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <h3 class="text-lg font-bold">{{ isEdit ? 'แก้ไขข้อมูลอะไหล่' : 'เพิ่มข้อมูลอะไหล่' }}</h3>
                <div>
                    <h1>{{ errorMessage }}</h1>
                    <h1 class="text-orange-500">{{ successMessage }}</h1>
                </div>

                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closeAddPartModal">
                    ✕
                </button>
            </div>
            <form @submit.prevent="submitForm" class="space-y-4">

                <div class=" grid grid-col-2 gap-4">
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ชื่ออะไหล่</label>
                        <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกชื่อลูกค้า" v-model="partName" />
                    </div>

                    <div class="col-start-2 relative">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ประเภทอะไหล่</label>
                        <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกเบอร์โทร" v-model="part_type" @focus="openSelecttype"
                            @blur="closeSelecttype" />
                        <div v-if="isSelectType"
                            class="max-h-36 overflow-y-auto absolute left-0 right-0 mt-1 bg-white border border-[#e4e9f0] rounded-md shadow-lg z-20">
                            <ul v-if="selectTypeList.length > 0" class="divide-y divide-[#f0f2f6] text-sm">
                                <li v-for="item in selectTypeList" :key="item">
                                    <button type="button"
                                        class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                        @mousedown.prevent="selectType(item)">
                                        {{ item }}
                                    </button>
                                </li>
                            </ul>

                        </div>
                    </div>
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ราคาที่ซื้อ / หน่วย</label>
                        <input type="number" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกช่องทางการติดต่อ" v-model="buy_price" />
                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">จำนวนเริ่มต้น</label>
                        <input type="number" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกที่อยู่" v-model="stock_quantity" />

                    </div>
                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>
                        <textarea class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกหมายเหตุเพิ่มเติม" v-model="notation" />
                    </div>

                </div>


                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" class="rounded-lg border px-4 py-2 text-sm cursor-pointer"
                        @click="closeAddPartModal">
                        ยกเลิก
                    </button>
                    <button type="submit" class="rounded-lg bg-[#3568e8] px-4 py-2 text-sm text-white cursor-pointer">
                        บันทึก
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>