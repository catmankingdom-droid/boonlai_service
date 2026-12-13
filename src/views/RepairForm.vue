<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '@/stores/supabaseClient'
import CustomerAutocomplete from '@/stores/CustomerAutocomplete.vue'
import CustomerForm, { type CreatedCustomer } from '../stores/CustomerForm.vue'
import CarForm from '@/stores/CarForm.vue'
import CarAutocomplete from '@/stores/CarAutocomplete.vue'
import DiagnosticsField from '@/stores/DiagnosticsField.vue'
import PartField from '@/stores/AboutDiagnostic/PartField.vue'

export interface RepairFormData {
    customer_id: number | null
    vehicle_id: number | null
    status: string
    labor_cost: number
}

export interface CreatedRepair extends RepairFormData {
    id: number
}

const getPayload = (): RepairFormData => ({
    customer_id: CustomerId.value,
    vehicle_id: VehicleId.value,
    status: repairStatus.value,
    labor_cost: laborCost.value,
})

const isNewCustomer = ref(false)
const isNewVehicle = ref(false)

const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)

const repairStatus = ref('อยู่ในคิว') //'อยู่ในคิว','กำลังซ่อม','ซ่อมเสร็จแล้ว','ส่งคืนแล้ว'
const laborCost = ref<number>(500)

const selectedCustomerId = ref<number | null>(null)
const selectedVehicleId = ref<number | null>(null)
const selectedCustomerFormId = ref<number | null>(null)

const CustomerId = ref<number | null>(null)
const VehicleId = ref<number | null>(null)
const RepairId = ref<number | null>(null)

const customerFormRef = ref<InstanceType<typeof CustomerForm> | null>(null)
const autocompletecustomerRef = ref<InstanceType<typeof CustomerAutocomplete> | null>(null)
const vehicleForm = ref<InstanceType<typeof CarForm> | null>(null)
const DiagnosticsForm = ref<InstanceType<typeof DiagnosticsField> | null>(null)

const handleCustomerSelect = (customer: any) => {
    selectedCustomerId.value = customer.id
    console.log('ลูกค้าที่ถูกเลือก ID:', customer.id)
}

const handleVehicleSelect = (vehicle: any) => {
    selectedVehicleId.value = vehicle.id

    autocompletecustomerRef.value?.forcedCustomerId(vehicle.customer_id)
    console.log('ลูกค้าที่ถูกเลือก ID:', vehicle.id)
    //errorMessage.value = vehicle.customer_id เช็คค่าตัวแปรเฉยๆ
}

// ล้างค่าเมื่อผู้ใช้พิมพ์แก้

const handleCustomerReset = () => {
    selectedCustomerId.value = null
    customerFormRef.value?.resetForm()
}

const handleVehicleReset = () => {
    selectedVehicleId.value = null
    vehicleForm.value?.resetForm()

}

const resolveCustomerId = async (): Promise<number | null> => {
    if (isNewCustomer.value) {
        const created = await customerFormRef.value?.submitForm()
        const id = created?.id ?? selectedCustomerFormId.value
        return typeof id === 'number' ? id : id ? Number(id) : null
    }
    return selectedCustomerId.value
}

const resolveVehicleId = async (customerId: number): Promise<number | null> => {
    if (isNewVehicle.value) {
        ข้อความแจ้งเตือนเฉพาะเรื่อง.value = "กำลังเพิ่มข้อมูลรถ"
        const created = await vehicleForm.value?.submitForm(customerId)
        const id = created?.id
        ข้อความแจ้งเตือนเฉพาะเรื่อง.value = "เพิ่มข้อมูลรถเรียบร้อย"
        return typeof id === 'number' ? id : id ? Number(id) : null
    }
    return selectedVehicleId.value
}

const ข้อความแจ้งเตือนเฉพาะเรื่อง = ref('')

const submitForm = async () => {
    errorMessage.value = null
    successMessage.value = null
    isProcessing.value = true

    /*
    if(RepairId){

    }
    กำลังจะทำให้สามารถแก้ใบซ่อมได้
    +
    หลังจากบันทึกใบซ่อมเข้าฐานข้อมูล ตัว isnewcustomer&isnewvehicle จะเป็น false + เป็นค่าที่บันทึกในฐานข้อมูล
    */
    try {
        const resolvedCustomerId = await resolveCustomerId()
        if (!resolvedCustomerId) {
            errorMessage.value = isNewCustomer.value
                ? 'กรุณากรอกข้อมูลลูกค้าใหม่ให้ครบถ้วน'
                : 'กรุณาเลือกลูกค้าก่อนบันทึก'
            return
        }

        const resolvedVehicleId = await resolveVehicleId(resolvedCustomerId)
        if (!resolvedVehicleId) {
            errorMessage.value = isNewVehicle.value
                ? 'กรุณากรอกข้อมูลรถคันใหม่ให้ครบถ้วน'
                : 'กรุณาเลือกรถก่อนบันทึก'
            return
        }

        CustomerId.value = resolvedCustomerId
        VehicleId.value = resolvedVehicleId

        const payload = getPayload()
        const { data, error } = await supabase
            .from('repairs')
            .insert(payload)
            .select().single()

        if (error) {
            console.error('Error inserting repair:', error)
            errorMessage.value = error.message
            return
        }
        RepairId.value = data.id
        successMessage.value = 'บันทึกใบการซ่อมเรียบร้อยแล้ว'
    } finally {
        isProcessing.value = false
    }

    const diagnosticsSaved = await DiagnosticsForm.value?.saveToDatabase(RepairId.value)
    if (diagnosticsSaved === false) {
        errorMessage.value = 'บันทึกใบซ่อมแล้ว แต่บันทึกข้อมูลการวินิจฉัยไม่สำเร็จ'
        return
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
                <h1>ใบการซ่อม</h1>
            </div>

        </header>
        <hr>
        <div class="col-start-1 col-span-6 border-blue-500 m-4 gap-4">
            <h1 v-show="ข้อความแจ้งเตือนเฉพาะเรื่อง != null">{{ ข้อความแจ้งเตือนเฉพาะเรื่อง }}</h1>
            <br>
            <div class="grid  grid-cols-12 gap-8 items-start">

                <div class="col-start-1 col-span-3">

                    <label class="flex items-center gap-2">
                        <input type="radio" customer_id="vehicleMode" :value="false" v-model="isNewVehicle" />
                        <span>เลือกรถที่มีในระบบ</span>
                    </label>
                    <CarAutocomplete v-if="!isNewVehicle" @select="handleVehicleSelect" @clear="handleVehicleReset" />

                    <label class="flex items-center gap-2 mt-4">
                        <input type="radio" customer_id="vehicleMode" :value="true" v-model="isNewVehicle" />
                        <span>เพิ่มรถคันใหม่</span>
                    </label>
                    <div v-if="isNewVehicle" class="border-2 p-4 border-blue-500 rounded-lg mt-2">
                        <CarForm ref="vehicleForm" />
                        <div class="flex gap-3 mt-4">
                            <button type="button" @click="handleVehicleReset"
                                class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                                ล้าง
                            </button>
                        </div>
                    </div>


                </div>

                <div class="col-start-4 col-span-3 ">

                    <label class="flex items-center gap-2">
                        <input type="radio" customer_id="customerMode" :value="false" v-model="isNewCustomer" />
                        <span>เลือกลูกค้าเดิม</span>
                    </label>
                    <CustomerAutocomplete v-if="!isNewCustomer" @select="handleCustomerSelect"
                        @clear="handleCustomerReset" ref="autocompletecustomerRef" />

                    <label class="flex items-center gap-2 mt-4">
                        <input type="radio" customer_id="customerMode" :value="true" v-model="isNewCustomer" />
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


                    <!--
                    <div class="">
                        <CarForm ref="vehicleForm" />
                        <div class="flex gap-3 mt-4">
                            <button type="button" @click="handleVehicleReset"
                                class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                                ล้าง
                            </button>
                        </div>
                    </div>-->
                </div>
                <div class="col-span-6 flex flex-col gap-6">
                    <div class="flex gap-8 items-start">
                        <div> <!-- class="col-start-7 col-span-2" -->
                            <h1>สถานะการซ่อม</h1> <!-- 'อยู่ในคิว','กำลังซ่อม','ซ่อมเสร็จแล้ว',''-->
                            <label class="flex items-center gap-2">
                                <input type="radio" customer_id="statusMode" value="อยู่ในคิว" v-model="repairStatus" />
                                <span>อยู่ในคิว</span>
                            </label>
                            <label class="flex items-center gap-2">
                                <input type="radio" customer_id="statusMode" value="กำลังซ่อม" v-model="repairStatus" />
                                <span>กำลังซ่อม</span>
                            </label>
                            <label class="flex items-center gap-2">
                                <input type="radio" customer_id="statusMode" value="ซ่อมเสร็จแล้ว"
                                    v-model="repairStatus" />
                                <span>ซ่อมเสร็จแล้ว</span>
                            </label>
                            <label class="flex items-center gap-2">
                                <input type="radio" customer_id="statusMode" value="ส่งคืนแล้ว"
                                    v-model="repairStatus" />
                                <span>ส่งคืนแล้ว</span>
                            </label>
                        </div>
                        <div class="col-start-9 col-span-2">
                            <h1>ค่าแรง</h1>
                            <input type="number" v-model="laborCost" placeholder="กรอกราคาค่าแรง..." step="100"
                                style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.95rem; outline: none;" />
                        </div>
                    </div>
                    <div> <!-- class="col-start-7 col-span-2" -->
                        <button type="button" @click="submitForm" class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                            บันทึก
                        </button>
                    </div>
                </div>
            </div>
            <br>
            <div class="grid  grid-cols-2 gap-8 items-start">
                <div class="">
                    <DiagnosticsField ref="DiagnosticsForm" />
                </div>
                <div class="">
                    <PartField ref="PartForm" />
                </div>
            </div>
            <br>
        </div>
    </main>
</template>