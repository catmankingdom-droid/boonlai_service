<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '../stores/supabaseClient'

export interface CarFormData {
    customer_id: number | null
    brand: string
    model: string
    license_plate: string | null
    chassis_number: string | null
}

export interface CreatedCar extends CarFormData {
    id: number
}

const emit = defineEmits<{
    (e: 'created', car: CreatedCar): void
}>()



const brand = ref('')
const model = ref('')
const license_plate = ref('')
const chassis_number = ref('')

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)
const carForm = ref<HTMLFormElement | null>(null)

const getPayload = (): CarFormData => ({
    customer_id: null,
    brand: brand.value,
    model: model.value,
    license_plate: license_plate.value || null,
    chassis_number: chassis_number.value || null,
})

const clearInputs = () => {
    brand.value = ''
    model.value = ''
    license_plate.value = ''
    chassis_number.value = ''
}

const resetForm = () => {
    clearInputs()
    errorMessage.value = null
    successMessage.value = null
}

const carAddButton = async (cust_id: number): Promise<CreatedCar | null> => {
    errorMessage.value = null
    successMessage.value = null
    isProcessing.value = true

    const payload = getPayload()
    payload.customer_id = cust_id

    const { data, error } = await supabase
        .from('vehicles')
        .insert(payload)
        .select()
        .single()

    isProcessing.value = false

    if (error) {
        console.error('Error inserting vehicle:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลรถเรียบร้อยแล้ว'
    if (data) {
        emit('created', data as CreatedCar)
    }
    const created: CreatedCar = {
        ...(data as Omit<CreatedCar, 'id'>),
        id: data.id,
    }
    clearInputs()

    return created
}

// เรียกได้จากปุ่มภายนอกผ่าน ref
const submitForm = async (cust_id: number | SubmitEvent) => {
    if (typeof cust_id !== 'number') {
        return
    }
    if (!carForm.value?.reportValidity()) {
        return
    }
    return await carAddButton(cust_id)
}

defineExpose({
    submitForm,
    resetForm,
    getPayload,
})
</script>

<template>
    <form ref="carForm" @submit.prevent="submitForm" class="space-y-3">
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
            <label class="block font-semibold mb-1">ป้ายทะเบียน</label>
            <input type="text" v-model="license_plate" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกป้ายทะเบียน" />
        </div>
        <div>
            <label class="block font-semibold mb-1">ยี่ห้อรถ</label>
            <input type="text" required v-model="brand" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกยี่ห้อรถ" />
        </div>

        <div>
            <label class="block font-semibold mb-1">รุ่นรถ</label>
            <input type="text" v-model="model" class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกรุ่นรถ" />
        </div>



        <div>
            <label class="block font-semibold mb-1">เลขตัวถัง</label>
            <input type="text" v-model="chassis_number" class="border-2 rounded px-3 py-2 w-full"
                placeholder="กรอกเลขตัวถัง" />
        </div>


    </form>
</template>