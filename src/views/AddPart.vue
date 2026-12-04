<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '../stores/supabaseClient'

export interface PartFormData {
    name: string
    buy_price: number
    stock_quantity: number
    details: string | null
}

export interface CreatedPart extends PartFormData {
    id: bigint
}

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)
const PartForm = ref<HTMLFormElement | null>(null)

const name = ref('')
const buy_price = ref(0)
const stock_quantity = ref(1)
const details = ref('')


const getPayload = (): PartFormData => ({
    name: name.value,
    buy_price: buy_price.value,
    stock_quantity: stock_quantity.value,
    details: details.value || null,
})

const clearInputs = () => {
    name.value = ''
    buy_price.value = 0
    stock_quantity.value = 1
    details.value = ''
}

const resetForm = () => {
    clearInputs()
    errorMessage.value = null
    successMessage.value = null
}
const submitForm = () => {
    if (!PartForm.value?.reportValidity()) {
        return null
    }
    partAddButton()
}

const partAddButton = async () => {
    errorMessage.value = null
    successMessage.value = null
    isProcessing.value = true

    const { error } = await supabase
        .from('parts')
        .insert(getPayload())
        .select()

    isProcessing.value = false

    if (error) {
        console.error('Error inserting Part:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลอะไหล่เรียบร้อยแล้ว'

    clearInputs()

}
</script>

<template>
    <main class="">
        <header class="h-1/6 grid grid-cols-7 gap-4 m-4">
            <div class="text-center content-center h-1/2 self-center col-start-1 border-2 border-gray-400 rounded-lg">
                <h1 v-show="isProcessing">กำลังทำงาน</h1>
                <h1 v-show="errorMessage != null">{{ errorMessage }}</h1>
            </div>
            <div class="text-center content-center h-full col-start-4">
                <h1>เพิ่มอะไหล่</h1>
            </div>

        </header>
        <hr>
        <div class="h-5/6 grid  grid-cols-11 px-4 m-4">
            <div class="col-start-3 col-span-2 border-blue-500 ">
                <form ref="PartForm" @submit.prevent="submitForm" class="space-y-3">
                    <div class="col-start-3 col-span-2 border-blue-500 ">
                        <br>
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
                            <label class="block font-semibold mb-1">ชื่ออะไหล่</label>
                            <input type="text" required v-model="name" class="border-2 rounded px-3 py-2 w-full"
                                placeholder="กรอกชื่ออะไหล่ตรงนี้" />
                        </div>

                        <div>
                            <label class="block font-semibold mb-1">ราคาซื้อ</label>
                            <input type="number" required v-model="buy_price" step="100"
                                class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกราคาซื้อตรงนี้" />
                        </div>

                        <div>
                            <label class="block font-semibold mb-1">จำนวน</label>
                            <input type="number" v-model="stock_quantity" step="1" min="0"
                                class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกจำนวนตรงนี้" />
                        </div>

                        <div>
                            <label class="block font-semibold mb-1">รายละเอียดเพิ่มเติม</label>
                            <input type="text" v-model="details" class="border-2 rounded px-3 py-2 w-full"
                                placeholder="กรอกรายละเอียดตรงนี้" />
                        </div>
                        <div class="flex gap-3 mt-4">
                            <button type="button" @click="resetForm"
                                class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                                ล้าง
                            </button>

                            <button type="button" @click="submitForm"
                                class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                                บันทึก
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </main>
</template>