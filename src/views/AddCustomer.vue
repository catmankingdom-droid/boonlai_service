<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '../stores/supabaseClient'
import CustomerForm, { type CreatedCustomer } from '../stores/CustomerForm.vue'

const errorMessage = ref<string | null>(null);
const isProcessing = ref(false)
const customerFormRef = ref<InstanceType<typeof CustomerForm> | null>(null)

const handleExternalSave = () => {
    customerFormRef.value?.submitForm()
}

const handleExternalReset = () => {
    customerFormRef.value?.resetForm()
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
                <h1>เพิ่มลูกค้า</h1>
            </div>

        </header>
        <hr>
        <div class="h-5/6 grid  grid-cols-11 px-4 m-4">


            <div class="col-start-3 col-span-2 border-blue-500 ">
                <br>
                <CustomerForm ref="customerFormRef" />
                <div class="flex gap-3 mt-4">
                    <button type="button" @click="handleExternalReset"
                        class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                        ล้าง
                    </button>

                    <button type="button" @click="handleExternalSave"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        บันทึก
                    </button>
                </div>
            </div>
        </div>
    </main>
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
            </div> */
</style>