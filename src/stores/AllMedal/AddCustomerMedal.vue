<script setup lang="ts">
import { ref } from 'vue'

import { supabase } from '../supabaseClient'

/*const goToCustomerList = () => {
    router.push('/customerlist')
}*/
const emit = defineEmits<{ (e: 'AddSuccess'): void, (e: 'AddSuccessWithData', created: CreatedCustomer): void, (e: 'update', customer: any): void }>()
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null)

const submitForm = () => {
    if (isEditCustomer.value) {
        customerEditButton()
    } else {
        customerAddButton()
    }
}
//////////////////////////////
//เปิดปิด modal
const isAddCustomerOpen = ref(false)

const openAddCustomerModal = () => {
    isAddCustomerOpen.value = true
}

const closeAddCustomerModal = () => {
    isAddCustomerOpen.value = false
}
////////////////////////////////////////////////////////
const customerName = ref('')
const customerPhoneNum = ref('')
const customerContact = ref('')
const customerAddress = ref('')
const customerNotation = ref('')

export interface CustomerFormData {
    name: string
    phone_num: string
    contact_info: string | null
    address: string | null
    notation: string | null
}

export interface CreatedCustomer extends CustomerFormData {
    id: number
}
const getPayload = (): CustomerFormData => ({
    name: customerName.value.trim(),
    phone_num: customerPhoneNum.value.trim(),
    contact_info: customerContact.value.trim() || null,
    address: customerAddress.value.trim() || null,
    notation: customerNotation.value.trim() || null,
})
const clearInputs = () => {
    customerName.value = ''
    customerPhoneNum.value = ''
    customerContact.value = ''
    customerAddress.value = ''
    customerNotation.value = ''
}

const customerAddButton = async () => {
    errorMessage.value = null
    successMessage.value = null

    const { data, error } = await supabase
        .from('customers')
        .insert(getPayload())
        .select()
        .single()


    if (error) {
        console.error('Error inserting customer:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลลูกค้าเรียบร้อยแล้ว'
    const created: CreatedCustomer = {
        ...(data as Omit<CreatedCustomer, 'id'>),
        id: data.id,
    }
    emit("AddSuccess")
    emit("AddSuccessWithData", created)
    clearInputs()
    closeAddCustomerModal()

}
//////////////////////////////////////
//Phone number Formating
const formattedPhone = ref('')

const formatSinglePhoneChunk = (digits: string): string => {
    if (digits.length <= 3) return digits
    if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`
}

const formatPhoneNumber = (rawValue: string): string => {
    // 1. เอาเฉพาะตัวเลข 0-9 ทั้งหมด
    const digits = rawValue.replace(/\D/g, '')
    if (!digits) return ''

    // 2. แบ่งตัวเลขเป็นชุดๆ ชุดละสูงสุด 10 หลัก แล้วจัดรูปแบบแต่ละชุด
    const chunks: string[] = []
    const normal: string[] = []
    for (let i = 0; i < digits.length; i += 10) {
        const chunk = digits.slice(i, i + 10)
        chunks.push(formatSinglePhoneChunk(chunk))
        normal.push(chunk)
    }

    // 3. รวมแต่ละชุดเข้าด้วยกันด้วยเครื่องหมายจุลภาค (,)
    customerPhoneNum.value = normal.join(',')
    return chunks.join(',')
}

const changePhoneNumOuput = (event: Event) => {
    const input = event.target as HTMLInputElement
    const formatted = formatPhoneNumber(input.value)

    input.value = formatted
    formattedPhone.value = formatted
}
///////////////////////////////////////////////////////////////
//การแก้ไขข้อมูล
const isEditCustomer = ref(false)
const oldCustomerData = ref<{ id: number, name: string, phone_num: string, contact_info: string | null, address: string | null, notation: string | null }>()
const openEditCustomerModal = (getCustomer: any) => {
    isEditCustomer.value = true
    openAddCustomerModal()

    oldCustomerData.value = getCustomer

    customerName.value = getCustomer.name
    customerContact.value = getCustomer.contact_info
    customerAddress.value = getCustomer.address
    customerNotation.value = getCustomer.notation

    const rawPhone = getCustomer.phone_num
    customerPhoneNum.value = rawPhone
    formattedPhone.value = formatPhoneNumber(rawPhone)
}

const customerEditButton = async () => {
    if (!oldCustomerData.value?.id) return

    const updates: Record<string, string | null> = {}

    if (customerName.value.trim() !== (oldCustomerData.value.name ?? '')) {
        updates.name = customerName.value.trim()
    }
    if (customerPhoneNum.value.trim() !== (oldCustomerData.value.phone_num ?? '')) {
        updates.phone_num = customerPhoneNum.value.trim() || null
    }
    if (customerContact.value.trim() !== (oldCustomerData.value.contact_info ?? '')) {
        updates.contact_info = customerContact.value.trim() || null
    }
    if (customerAddress.value.trim() !== (oldCustomerData.value.address ?? '')) {
        updates.address = customerAddress.value.trim() || null
    }
    if (customerNotation.value.trim() !== (oldCustomerData.value.notation ?? '')) {
        updates.notation = customerNotation.value.trim() || null
    }

    if (Object.keys(updates).length === 0) {
        isEditCustomer.value = false
        closeAddCustomerModal()
        return
    }

    const { data, error } = await supabase
        .from('customers')
        .update(updates)
        .eq('id', oldCustomerData.value.id)
        .select()
        .single()

    if (error) {
        console.error('Error updating customer:', error)
        return
    }

    if (data) {
        emit('update', data)
    }

    closeAddCustomerModal()
}
////////////////////////////////////////////////////////////////
defineExpose({ openAddCustomerModal, openEditCustomerModal })
</script>

<template>
    <!-- modal สำหรับเพิ่มรายชื่อลูกค้า -->
    <div v-if="isAddCustomerOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80%"
        @click.self="closeAddCustomerModal">
        <!-- ตัวกล่อง Modal -->
        <div class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <h3 class="text-lg font-bold">{{ isEditCustomer ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มข้อมูลลูกค้า' }}</h3>
                <div>
                    <h1>{{ errorMessage }}</h1>
                    <h1>{{ successMessage }}</h1>
                </div>

                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closeAddCustomerModal">
                    ✕
                </button>
            </div>


            <form @submit.prevent="submitForm" class="space-y-4">
                <div class=" grid grid-col-2 gap-4">
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ชื่อลูกค้า</label>
                        <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกชื่อลูกค้า" v-model="customerName" />
                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">เบอร์โทร</label>
                        <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกเบอร์โทร" @input="changePhoneNumOuput" :value="formattedPhone" />
                    </div>
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ช่องทางติดต่อ</label>
                        <textarea class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกช่องทางการติดต่อ" v-model="customerContact" />
                    </div>

                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ที่อยู่</label>
                        <textarea class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกที่อยู่" v-model="customerAddress" />

                    </div>
                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>
                        <textarea class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกหมายเหตุเพิ่มเติม" v-model="customerNotation" />
                    </div>

                </div>


                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" class="rounded-lg border px-4 py-2 text-sm cursor-pointer"
                        @click="closeAddCustomerModal">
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