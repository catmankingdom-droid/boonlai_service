<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/stores/supabaseClient.ts'
import CreatedCustomer from '@/stores/CustomerForm.vue'
import CustomerAutocomplete from '@/stores/CustomerAutocomplete.vue'
import CreatedCar from "@/stores/CarForm.vue"
import CreatedRepair from "@/views/RepairForm.vue"

const errorMessage = ref<string | null>(null);
const isProcessing = ref(false)

const route = useRoute()

interface Customer {
    id: number
    name: string
    phone_num: string
    contact_info: string | null
    address: string | null
}

interface Vehicle {
    id: number
    license_plate: string
    brand: string
    model: string
    chassis_number: string
}

interface Repair {
    id: number
    created_at: string
    status: string
}

const NowId = ref<string | string[]>('')
const newcustomerdata = ref<Customer | null>(null)
const customerdata = ref<Customer | null>(null)
const vehicle = ref<Vehicle | null>(null)
const newvehicledata = ref<Vehicle | null>(null)
const repairTimes = ref<Repair[] | null>(null)
const autoCustomerFormRef = ref<typeof CustomerAutocomplete | null>()

const formatDateDDMMYYYY = (isoString: string, timeZone = 'Asia/Bangkok'): string => {
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) {
        return ''
    }

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone,
    }).format(date)
}
const fetchCustomer = async (custom: Customer) => {
    isProcessing.value = true
    if (customerdata.value === null) {
        customerdata.value = { ...custom }
    }
    newcustomerdata.value = { ...custom }


    isProcessing.value = false
}

const fetchVehicleById = async (id: string | string[]) => {
    isProcessing.value = true
    const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('id', Number(id)).single()


    if (!error) {
        vehicle.value = { ...data }
        newvehicledata.value = { ...data }
    }
    isProcessing.value = false
    if (autoCustomerFormRef.value) {
        autoCustomerFormRef.value.forcedCustomerId(data.customer_id)
    }
    fetchRepairById(id)
}
const fetchRepairById = async (id: string | string[]) => {
    isProcessing.value = true
    const { data, error } = await supabase
        .from('repairs')
        .select('*')
        .eq('customer_id', Number(id))


    if (!error) {
        repairTimes.value = data
    }
    isProcessing.value = false
}
// ใช้ watch(..., { immediate: true }) เพื่อให้ดึงข้อมูลครั้งแรก และอัปเดตใหม่ทันทีหากเปลี่ยน :id บนหน้าเดิม
watch(
    () => route.params.id,
    (newId) => {
        if (newId) {
            NowId.value = newId
            fetchVehicleById(newId)
        }
    },
    { immediate: true }
)
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
type VehicleUpdatePayload = {
    brand?: string
    model?: string
    license_plate?: string | null
    chassis_number?: string | null
}
const buildVehicleUpdates = (): VehicleUpdatePayload | null => {
    const current = vehicle.value
    const draft = newvehicledata.value
    if (!current || !draft) return null

    const updates: VehicleUpdatePayload = {}

    const trimmedBrand = draft.brand?.trim() ?? ''
    if (trimmedBrand && trimmedBrand !== current.brand) {
        updates.brand = trimmedBrand
    }

    const trimmedModel = draft.model.trim()
    if (trimmedModel && trimmedModel !== current.model) {
        updates.model = trimmedModel
    }

    // ฟิลด์ที่อนุญาตให้เป็น null ได้: แปลงสตริงว่างเป็น null หากต้องการล้างค่า
    const license_plate = draft.license_plate?.trim() ? draft.license_plate.trim() : null
    if (license_plate !== (current.license_plate ?? null)) {
        updates.license_plate = license_plate
    }

    const chassis_number = draft.chassis_number?.trim() ? draft.chassis_number.trim() : null
    if (chassis_number !== (current.chassis_number ?? null)) {
        updates.chassis_number = chassis_number
    }

    return Object.keys(updates).length > 0 ? updates : null
}
const UpdateVehicleData = async () => {
    const updates = buildVehicleUpdates()
    if (!updates) {
        return
    }

    // ถ้า NowId เป็น ref ให้ใช้ NowId.value หรือถ้ามาจาก route ให้ใช้ route.params.id
    const rawId = typeof NowId === 'object' && NowId !== null && 'value' in NowId
        ? NowId.value
        : NowId
    const vehicleId = Number(Array.isArray(rawId) ? rawId[0] : rawId)

    if (!vehicleId || Number.isNaN(vehicleId)) {
        errorMessage.value = 'ไม่พบรหัสลูกค้าที่ถูกต้อง'
        console.error('Invalid customer id:', NowId)
        return
    }

    isProcessing.value = true
    errorMessage.value = null

    const { data, error } = await supabase
        .from('vehicles')
        .update(updates)
        .eq('id', vehicleId)
        .select()
        .single()

    isProcessing.value = false

    if (error) {
        console.error('Error updating customer:', error)
        errorMessage.value = error.message
        return
    }

    if (data) {
        vehicle.value = { ...data }
    }
}

const revertVehicleData = () => {
    if (!vehicle.value) {
        newvehicledata.value = null
        return
    }
    newvehicledata.value = { ...vehicle.value }
}

const updateCustomerId = async () => {
    isProcessing.value = true
    errorMessage.value = null
    const rawId = typeof NowId === 'object' && NowId !== null && 'value' in NowId
        ? NowId.value
        : NowId
    const vehicleId = Number(Array.isArray(rawId) ? rawId[0] : rawId)

    if (!vehicleId || Number.isNaN(vehicleId)) {
        errorMessage.value = 'ไม่พบรหัสลูกค้าที่ถูกต้อง'
        console.error('Invalid customer id:', NowId)
        return
    }

    const { data, error } = await supabase
        .from('vehicles')
        .update({ customer_id: newcustomerdata.value?.id })
        .eq('id', vehicleId)
        .select()
        .single()

    isProcessing.value = false

    if (error) {
        console.error('Error updating customer:', error)
        errorMessage.value = error.message
        return
    }

    if (data && newcustomerdata.value) {
        customerdata.value = { ...newcustomerdata.value }
    }

}
const revertCustomerData = () => {
    if (!customerdata.value) {
        newcustomerdata.value = null
        return
    }
    newcustomerdata.value = { ...customerdata.value }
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
                <h1>ข้อมูลรถ</h1>
            </div>

        </header>
        <hr>
        <div class="h-5/6  gap-4 m-4"> <!-- grid grid-cols-7 -->
            <div class=""> <!-- col-span-6 -->
                <div v-if="newvehicledata" class="flex  gap-4 m-4">

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">ป้ายทะเบียน</label>
                        <input type="text" v-model="newvehicledata.license_plate"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกป้ายทะเบียนตรงนี้" />
                    </div>
                    <div class="flex-auto ">
                        <label class="block font-semibold mb-1">ยี่ห้อรถ</label>
                        <input type="text" required v-model="newvehicledata.brand"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกยี่ห้อรถาตรงนี้" />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">รุ่นรถ</label>
                        <input type="text" required v-model="newvehicledata.model"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกรุ่นรถตรงนี้" />
                    </div>



                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">เลขตัวถัง</label>
                        <input type="text" v-model="newvehicledata.chassis_number"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกเลขตัวถังตรงนี้" />
                    </div>
                </div>
                <div v-else>
                    <h2>ไม่พบข้อมูลรถคันดังกล่าว</h2>
                </div>
                <div
                    v-if="vehicle?.brand !== newvehicledata?.brand || vehicle?.model !== newvehicledata?.model || vehicle?.license_plate !== newvehicledata?.license_plate || vehicle?.chassis_number !== newvehicledata?.chassis_number">
                    <button type="button" @click="UpdateVehicleData"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        บันทึก
                    </button>
                    <button type="button" @click="revertVehicleData"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        ย้อนกล้บ
                    </button>
                </div>
            </div>
            <br>
            <div class=""> <!-- col-span-6 -->
                <div class="grid grid-col-4">
                    <span>เจ้าของรถคนปัจจุบันตามฐานข้อมูล</span>
                    <CustomerAutocomplete ref="autoCustomerFormRef" @select="fetchCustomer" class="m-4" />
                    <div>กดเพื่อดูข้อมูลลูกค้า</div>
                </div>
                <div v-if="newcustomerdata" class="flex  gap-4 m-4">

                    <div class="flex-auto ">
                        <label class="block font-semibold mb-1">ชื่อลูกค้า</label>
                        <input type="text" required v-model="newcustomerdata.name"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกชื่อลูกค้าตรงนี้" disabled />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">เบอร์โทร</label>
                        <input type="text" required v-model="newcustomerdata.phone_num"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกเบอร์โทรลูกค้าตรงนี้" disabled />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">ช่องทางการติดต่อ</label>
                        <input type="text" v-model="newcustomerdata.contact_info"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกช่องทางการติดต่อตรงนี้"
                            disabled />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">ที่อยู่</label>
                        <input type="text" v-model="newcustomerdata.address" class="border-2 rounded px-3 py-2 w-full"
                            placeholder="กรอกที่อยู่ลูกค้าตรงนี้" disabled />
                    </div>
                </div>
                <div v-else>
                    <h2>ไม่พบข้อมูลลูกค้าดังกล่าว</h2>
                </div> <!-- newcustomerdata customerdata -->
                <div v-if="newcustomerdata?.id !== customerdata?.id">
                    <button type="button" @click="updateCustomerId" class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        บันทึก
                    </button>
                    <button type="button" @click="revertCustomerData"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        ย้อนกล้บ
                    </button>
                </div>
            </div>
            <div class=""> <!-- col-span-4 -->
                <div v-if="repairTimes" class="gap-4 m-4 h-30%">
                    ข้อมูลการนำรถเข้ามาใช้บริการ รวม {{ repairTimes.length }} ครั้ง
                    <ul v-if="repairTimes.length > 0"
                        class="border-2 rounded px-3 py-2 w-full grid grid-cols-5 gap-2 max-h-64 overflow-y-auto"">
                        <!-- 'อยู่ในคิว','กำลังซ่อม','ซ่อมเสร็จแล้ว','ส่งคืนแล้ว'-->
                        <li v-for="repair in repairTimes" :key="repair.id" @click="" class=" rounded " :class="repair.status === 'กำลังซ่อม'
                            ? 'bg-red-100'
                            : repair.status === 'ซ่อมเสร็จแล้ว'
                                ? 'bg-yellow-100'
                                : repair.status === 'อยู่ในคิว'
                                    ? 'bg-gray-100'
                                    : 'bg-green-100'
                            ">
                        <div style=" font-weight: 600; color: #1f2937;">{{ formatDateDDMMYYYY(repair.created_at) }}
                        </div>
                        <div style="font-size: 0.85rem; color: #6b7280;">สถานะการซ่อม: {{ repair.status ||
                            'ไม่มีข้อมูล'
                        }}
                        </div>
                        </li>
                    </ul>
                    <div v-else class="border-2 rounded px-3 py-2 w-full gap-2 content-center">
                        <div class="col-span-2 ">บุคคลนี้ไม่มีประวัติการซ่อมในระบบ</div>
                    </div>
                </div>
                <div v-else>
                    <h2>ไม่พบข้อมูลการนำรถเข้ามาใช้บริการ</h2>
                </div>
            </div>

        </div>
    </main>
</template>