<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '../stores/supabaseClient'

export interface CustomerFormData {
    name: string
    phone_num: string
    contact_info: string | null
    address: string | null
}

export interface CreatedCustomer extends CustomerFormData {
    id: number
}

const emit = defineEmits<{ //เมื่อมีการกระทำในcomponentลูก ลูกจะส่งข้อมูลออกไป
    (e: 'created', customer: CreatedCustomer): void
}>()



const customerName = ref('')
const phonenum = ref('')
const contactInfo = ref('')
const address = ref('')

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)
const customerForm = ref<HTMLFormElement | null>(null)

const getPayload = (): CustomerFormData => ({
    name: customerName.value.trim(),
    phone_num: phonenum.value.trim(),
    contact_info: contactInfo.value.trim() || null,
    address: address.value.trim() || null,
})

const clearInputs = () => {
    customerName.value = ''
    phonenum.value = ''
    contactInfo.value = ''
    address.value = ''
}

const resetForm = () => {
    clearInputs()
    errorMessage.value = null
    successMessage.value = null
}

const customerAddButton = async (): Promise<CreatedCustomer | null> => {
    errorMessage.value = null
    successMessage.value = null
    isProcessing.value = true

    const { data, error } = await supabase
        .from('customers')
        .insert(getPayload())
        .select()
        .single()

    isProcessing.value = false

    if (error) {
        console.error('Error inserting customer:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลลูกค้าเรียบร้อยแล้ว'
    if (data) {
        emit('created', data as CreatedCustomer)
    }
    const created: CreatedCustomer = {
        ...(data as Omit<CreatedCustomer, 'id'>),
        id: data.id,
    }
    emit('created', created)
    clearInputs()

    return created
}

// เรียกได้ทั้งจาก <form @submit> และจากปุ่มภายนอกผ่าน ref
const submitForm = async (): Promise<CreatedCustomer | null> => {
    if (!customerForm.value?.reportValidity()) {
        return null
    }
    return await customerAddButton()
}

defineExpose({
    submitForm,
    resetForm,
    getPayload,
})
</script>

<template>
    <form ref="customerForm" @submit.prevent="submitForm" class="space-y-3">
        <div v-if="isProcessing" class="text-sm text-blue-600 font-medium">
            กำลังบันทึกข้อมูล...
        </div>
        <div v-if="errorMessage" class="text-sm text-red-600 font-medium">
            {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="text-sm text-green-600 font-medium">
            {{ successMessage }}
        </div>

        <div>
            <label class="block font-semibold mb-1">ชื่อลูกค้า</label>
            <input type="text" required v-model="customerName" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกชื่อลูกค้าตรงนี้" />
        </div>

        <div>
            <label class="block font-semibold mb-1">เบอร์โทร</label>
            <input type="text" required v-model="phonenum" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกเบอร์โทรลูกค้าตรงนี้" />
        </div>

        <div>
            <label class="block font-semibold mb-1">ช่องทางการติดต่อ</label>
            <input type="text" v-model="contactInfo" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกช่องทางการติดต่อตรงนี้" />
        </div>

        <div>
            <label class="block font-semibold mb-1">ที่อยู่</label>
            <input type="text" v-model="address" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกที่อยู่ลูกค้าตรงนี้" />
        </div>


    </form>
</template>

<style scoped>
/* <div class="col-start-3 col-span-2 border-blue-500 ">
                <br>
                <form ref="customerForm" v-on:submit.prevent="customerAddButton()">
                    <h1>ชื่อลูกค้า</h1>
                    <p><input type="text" required v-model="customerName" class="border-2 h-auto"
                            placeholder="กรอกชื่อลูกค้าตรงนี้">
                    </p>

                    <h1>เบอร์โทร</h1>
                    <p><input type="text" required v-model="phonenum" class="border-2 h-auto"
                            placeholder="กรอกเบอร์โทรลูกค้าตรงนี้">
                    </p>

                    <h1>ช่องทางการติดต่อ</h1>
                    <p><input type="text" v-model="contactInfo" class="border-2 h-auto"
                            placeholder="กรอกช่องทางการติดต่อตรงนี้">
                    </p>

                    <h1>ที่อยู่</h1>
                    <p><input type="text" v-model="address" class="border-2 h-auto"
                            placeholder="กรอกที่อยู่ลูกค้าตรงนี้">
                    </p>
                    <div class="flex place-content-center gap-4"><button type="button" @click="customerForm?.reset()"
                            class="py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md shadow-blue-500/25 transition duration-150 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-4">ล้าง</button>
                        <button type="submit"
                            class="py-2 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md shadow-blue-500/25 transition duration-150 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed mt-4">
                            เพิ่มลูกค้า</button>
                    </div>
                </form>
            </div> 
            ////////////////////////////////////////////
            <div class="flex justify-center gap-4 pt-2">
            <button type="button" @click="resetForm" :disabled="isProcessing"
                class="py-3 px-4 bg-gray-500 hover:bg-gray-600 active:bg-gray-700 text-white font-semibold rounded-xl shadow-md transition duration-150 disabled:opacity-60 disabled:cursor-not-allowed">
                ล้าง
            </button>

            <button type="submit" :disabled="isProcessing"
                class="py-2 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md shadow-blue-500/25 transition duration-150 disabled:opacity-60 disabled:cursor-not-allowed">
                เพิ่มลูกค้า
            </button>
        </div>*/
</style>