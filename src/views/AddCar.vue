<script setup lang="ts">
import { ref } from 'vue'
import CustomerAutocomplete from '@/stores/CustomerAutocomplete.vue'
import CustomerForm, { type CreatedCustomer } from '../stores/CustomerForm.vue'
import CarForm from '@/stores/CarForm.vue'

const isNewCustomer = ref(false)
const errorMessage = ref<string | null>(null);
const isProcessing = ref(false)

const selectedCustomerId = ref(null)
const selectedCustomerFormId = ref<number | null>(null)

const customerFormRef = ref<InstanceType<typeof CustomerForm> | null>(null)
const vehicleForm = ref<InstanceType<typeof CarForm> | null>(null)

const handleCustomerSelect = (customer: any) => {
    selectedCustomerId.value = customer.id
    console.log('ลูกค้าที่ถูกเลือก ID:', customer.id)
}

// ล้างค่าเมื่อผู้ใช้พิมพ์แก้
const handleCustomerClear = () => {
    selectedCustomerId.value = null
}

const handleCustomerReset = () => {
    customerFormRef.value?.resetForm()
}
const handleVehicleReset = () => {
    vehicleForm.value?.resetForm()
}
const handleVehicleSave = async () => {
    errorMessage.value = null
    isProcessing.value = true

    try {
        let customerId: number | null = null

        if (isNewCustomer.value) {
            // โหมดเพิ่มลูกค้าใหม่: ดึง id จาก event @created ของ CustomerForm หรือให้ submitForm คืนค่า id
            const created = await customerFormRef.value?.submitForm()
            customerId = created?.id ?? (selectedCustomerFormId.value ? selectedCustomerFormId.value : null)
        } else {
            // โหมดเลือกลูกค้าเดิมจาก Autocomplete
            customerId = selectedCustomerId.value ? selectedCustomerId.value : null
        }

        if (!customerId) {
            errorMessage.value = isNewCustomer.value
                ? 'กรุณากรอกข้อมูลลูกค้าใหม่ให้ครบถ้วน'
                : 'กรุณาเลือกลูกค้าจากรายการก่อนบันทึก'
            return
        }

        await vehicleForm.value?.submitForm(customerId)
    } finally {
        isProcessing.value = false
    }
}

</script>

<template>
    <main>
        <header class="h-1/6 grid grid-cols-7 gap-4 m-4">
            <div class="text-center content-center h-1/2 self-center col-start-1 border-2 border-gray-400 rounded-lg">
                <h1 v-show="isProcessing">กำลังทำงาน</h1>
                <h1 v-show="errorMessage != null">{{ errorMessage }}</h1>
            </div>
            <div class="text-center content-center h-full col-start-4">
                <h1>เพิ่มรถยนต์</h1>
            </div>

        </header>
        <hr>
        <div class="col-start-3 col-span-6 border-blue-500 m-4">
            <br>
            <div class="grid grid grid-cols-12 gap-4">

                <div class="col-start-4 col-span-3"><label class="flex items-center gap-2">
                        <input type="radio" name="customerMode" :value="false" v-model="isNewCustomer" />
                        <span>เลือกลูกค้าเดิม</span>
                    </label>
                    <CustomerAutocomplete v-if="!isNewCustomer" @select="handleCustomerSelect"
                        @clear="handleCustomerClear" />

                    <label class="flex items-center gap-2 mt-4">
                        <input type="radio" name="customerMode" :value="true" v-model="isNewCustomer" />
                        <span>เพิ่มลูกค้าใหม่</span>
                    </label>
                    <div v-if="isNewCustomer" class="border-2 p-4 border-blue-500 rounded-lg mt-2">
                        <CustomerForm ref="customerFormRef"
                            @created="(cust: CreatedCustomer) => (selectedCustomerFormId = cust.id)" />
                        <div class="flex gap-3 mt-4">
                            <button type="button" @click="handleCustomerReset"
                                class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                                ล้าง
                            </button>
                        </div>
                    </div>
                </div>
                <div class="col-start-7 col-span-3 ">
                    <div class="">
                        <CarForm ref="vehicleForm" />
                        <div class="flex gap-3 mt-4">
                            <button type="button" @click="handleVehicleReset"
                                class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                                ล้าง
                            </button>

                            <button type="button" @click="handleVehicleSave"
                                class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                                บันทึก
                            </button>
                        </div>
                    </div>
                </div>
                <div class="col-start-1">

                </div>

            </div>

            <!-- <form v-on:submit.prevent="vehicleAddButton()">
                <h1>ชื่อลูกค้า</h1>
                <p>Item name:
                    <input type="text" required v-model="customerName" class="border-2 h-auto"
                        placeholder="กรอกชื่อลูกค้าตรงนี้">
                </p>

                <br>
                <h1>เบอร์โทร</h1>
                <p>Item name:
                    <input type="text" required v-model="phonenum" class="border-2 h-auto"
                        placeholder="กรอกเบอร์โทรลูกค้าตรงนี้">
                </p>
                <br>
                <h1>ช่องทางการติดต่อ</h1>
                <p>Item name:
                    <input type="text" v-model="contactInfo" class="border-2 h-auto"
                        placeholder="กรอกช่องทางการติดต่อตรงนี้">
                </p>
                <br>
                <h1>ที่อยู่</h1>
                <p>Item name:
                    <input type="text" v-model="address" class="border-2 h-auto" placeholder="กรอกที่อยู่ลูกค้าตรงนี้">
                </p>
                <br>
                <button type="submit">Add item</button>
            </form>-->
        </div>
    </main>
</template>