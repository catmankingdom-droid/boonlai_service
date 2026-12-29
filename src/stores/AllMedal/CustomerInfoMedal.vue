<script setup lang="ts">
import { ref } from 'vue'

import { supabase } from '../supabaseClient'
import AddVehicleMedal from './AddVehicleMedal.vue';
import AddCustomerMedal from './AddCustomerMedal.vue';
//import { useRouter } from 'vue-router'
//import { F } from 'vue-router/dist/index-D7ja2BKs.js';


const emit = defineEmits<{
    (e: 'update', customer: any): void
    (e: 'open-vehicle', vehicleId: number): void
}>()
////////////////////////////////////////////////////////////////
//เปิดปิด modal
const isCustomerInfoOpen = ref(false)

const openCustomerInfoModal = () => {
    isCustomerInfoOpen.value = true
}

const closeCustomerInfoModal = () => {
    isCustomerInfoOpen.value = false
}
////////////////////////////////////////////////////////
//จัดการข้อมูลลูกค้า
const customer = ref<({ id: number, name: string, phone_num: string, contact_info: string | null, address: string | null, notation: string | null })>()
const vehicles = ref<any[]>([])
const repaired = ref<any[]>([])

const OpenInfoFromCustomerList = (getcustomer: any) => {
    openCustomerInfoModal()
    vehicles.value = []
    repaired.value = []

    customer.value = getcustomer
    fetchVehicles()
    fetchRepaired()
}

const findVehicleSearchQuery = ref('')
let vehicleSearchTimeout: number | undefined = 0
const isFetchingVehicle = ref(false)

const fetchVehicles = async () => {
    isFetchingVehicle.value = true
    /*isLoading.value = true
    errorMessage.value = null*/

    const q = findVehicleSearchQuery.value.trim()
    clearTimeout(vehicleSearchTimeout)
    let query = supabase
        .from('vehicles')
        .select('id,brand,model,license_plate').eq('customer_id', customer.value?.id)

    if (q) {
        const filters = [
            `brand.ilike.%${q}%`,
            `model.ilike.%${q}%`,
            `license_plate.ilike.%${q}%`,
            `chassis_number.ilike.%${q}%`,
        ]
        query = query.or(filters.join(','))
    }

    vehicleSearchTimeout = setTimeout(async () => {
        const { data, error } = await query.order('id', { ascending: false }).limit(10)

        //isLoading.value = false
        if (error) {
            console.error('Error fetching vehicls:', error)
            //errorMessage.value = error.message
            return
        }

        vehicles.value = data ?? []
    }, 300)
    isFetchingVehicle.value = false
}

const findRepairedSearchQuery = ref('')
let repairedSearchTimeout: number | undefined = 0
const isFetchingRepaired = ref(false)
const fetchRepaired = async () => {
    isFetchingRepaired.value = true
    /*isLoading.value = true
    errorMessage.value = null*/

    const q = findRepairedSearchQuery.value.trim()
    clearTimeout(repairedSearchTimeout)
    let query = supabase
        .from('repairs')
        .select('id,created_at,vehicle_licence_plate,status,total_prices').eq('customer_id', customer.value?.id)

    if (q) {
        const filters = [
            `vehicle_licence_plate.ilike.%${q}%`,
            `vehicle_brand.ilike.%${q}%`,
            `license_plate.ilike.%${q}%`,
            `vehicle_model.ilike.%${q}%`,
            `id.ilike.%${q}%`,
        ]
        query = query.or(filters.join(','))
    }

    repairedSearchTimeout = setTimeout(async () => {
        const { data, error } = await query.order('id', { ascending: false }).limit(10)

        //isLoading.value = false
        if (error) {
            console.error('Error fetching vehicls:', error)
            //errorMessage.value = error.message
            return
        }

        repaired.value = data ?? []
    }, 300)
    isFetchingRepaired.value = false
}
//////////////////////////////////////////////////////
//การเพิ่มข้อมูลรถ
const AddVehicleMedalRef = ref<typeof AddVehicleMedal>()

const openAddVehicleModal = () => {
    AddVehicleMedalRef.value?.openAddVehicleModalWithCustomerData(customer.value)
}

///////////////////////////////////////////////////////
//การแก้ไขข้อมูลลูกค้า
const EditCustomerMedal = ref<typeof AddCustomerMedal>()

const openEditCustomerModal = () => {
    EditCustomerMedal.value?.openEditCustomerModal(customer.value)
}

const UpdateCustomerData = (getCustomer: any) => {
    customer.value = getCustomer
    emit('update', customer.value)
}
//////////////////////////////////////////////////////
//เปิดด้วย CustomerId
let customerSearchTimeout: number | undefined = 0
const OpenInfoWithCustomerId = async (customerId: number) => {
    openCustomerInfoModal()
    vehicles.value = []
    repaired.value = []
    clearTimeout(customerSearchTimeout)


    customerSearchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('customers')
            .select('*').eq('id', customerId).single()

        //isLoading.value = false
        if (error) {
            console.error('Error fetching vehicls:', error)
            //errorMessage.value = error.message
            return
        }
        if (data) {
            customer.value = data
            await fetchVehicles()
            await fetchRepaired()
        }
    }, 300)
}
const openVehicleDetail = (vehicleId: number) => {
    closeCustomerInfoModal()
    emit('open-vehicle', vehicleId)
}
//////////////////////////////////////////////////////
defineExpose({ OpenInfoFromCustomerList, OpenInfoWithCustomerId })
</script>
<template>

    <div v-if="isCustomerInfoOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80% "
        @click.self="closeCustomerInfoModal">
        <!-- ตัวกล่อง Modal -->
        <div
            class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left max-h-4/5 overflow-y-auto my-2 space-y-2">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <div>
                    <div class="flex">
                        <h3 class="text-lg font-bold">ข้อมูลลูกค้า · {{ customer?.name }}</h3>
                    </div>
                    <div class="modal-sub text-xs text-gray-400">รายละเอียดลูกค้า รถยนต์ที่เป็นเจ้าของ และประวัติใบซ่อม
                    </div>
                </div>
                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closeCustomerInfoModal">
                    ✕
                </button>
            </div>

            <!--///////////////////////////////////////////////// ข้อมูลลูกค้า /////////////////////////////////////////////////-->
            <form @submit.prevent="" class="space-y-4">
                <div class=" grid grid-col-2 gap-4  mb-4 mt-2">
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ชื่อลูกค้า</label>
                        <b type="text" class="w-full text-sm">{{ customer?.name
                        }}</b>
                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">เบอร์โทร</label>

                        <b class="w-full text-sm">{{
                            customer?.phone_num }}</b>
                    </div>
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ช่องทางติดต่อ</label>

                        <b class="w-full text-sm">{{
                            customer?.contact_info }}</b>
                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ที่อยู่</label>

                        <b class="w-full text-sm">{{
                            customer?.address }}</b>
                    </div>
                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>

                        <b class="w-full text-sm">{{
                            customer?.notation }}</b>
                    </div>

                </div>

                <!--///////////////////////////////////////////////// ข้อมูลรถที่เป็นเจ้าของ /////////////////////////////////////////////////-->
                <div class="detail-section mt-5 border-t border-t-[#f0f2f6] pt-3">
                    <div class="panel-head flex gap-4 justify-between">
                        <h3 class="place-self-center">รถยนต์ของลูกค้า ({{ vehicles.length }})</h3>
                        <input v-model="findVehicleSearchQuery" placeholder="กรอกทะเบียน ยี่ห้อ หรือรุ่นรถ..."
                            class="w-2/5 rounded-md border border-[#e4e9f0] p-2 text-sm" @input="fetchVehicles" />
                        <button
                            class="justify-self-end bg-[#3568e8] border px-4 rounded-xl text-white cursor-pointer text-xs"
                            @click="openAddVehicleModal">＋ เพิ่มรถยนต์</button>
                    </div>
                    <div v-if="isFetchingVehicle" class=" pr-1 my-2 space-y-2">
                        <button class="link-row border border-[#f0f2f6] my-2 p-3 flex justify-center w-full">
                            <span class="grid justify-center text-left">
                                <b>กำลังโหลดข้อมูล</b>
                            </span>
                        </button>
                    </div>

                    <div v-else-if="vehicles.length != 0" class="max-h-36 overflow-y-auto pr-1 my-2 space-y-2">
                        <button
                            class="link-row border border-[#f0f2f6] my-2 p-3 flex justify-between w-full cursor-pointer"
                            @click="openVehicleDetail(v.id)" v-for="v in vehicles">
                            <span class="grid justify-start text-left">
                                <b>{{ v.license_plate }}</b>
                                <small>{{ v.brand }} {{ v.model }}</small>
                            </span>
                            <span class="place-self-center">ดูข้อมูลรถ →</span>
                        </button>
                    </div>

                    <div v-else class=" pr-1 my-2 space-y-2">
                        <button class="link-row border border-[#f0f2f6] my-2 p-3 flex justify-center w-full">
                            <span class="grid justify-center text-left">
                                <b>ไม่พบข้อมูลรถ</b>
                            </span>
                        </button>
                    </div>

                </div>

                <!--///////////////////////////////////////////////// ข้อมูลใบซ่อม /////////////////////////////////////////////////-->
                <div class="detail-section mt-5 border-t border-t-[#f0f2f6] pt-3">
                    <div class="panel-head flex gap-4 justify-between">
                        <h3 class="place-self-center">ประวัติใบซ่อม ({{ repaired.length }})</h3>
                        <input v-model="findRepairedSearchQuery" placeholder="กรอกทะเบียน ยี่ห้อ หรือรุ่นรถ..."
                            class="w-2/5 rounded-md border border-[#e4e9f0] p-2 text-sm" @input="fetchRepaired" />
                        <button
                            class="justify-self-end bg-[#3568e8] border px-4 rounded-xl text-white cursor-pointer text-xs"
                            @click="">＋ เพิ่มใบซ่อม</button>
                    </div>

                    <div v-if="isFetchingRepaired" class=" pr-1 my-2 space-y-2">
                        <button class="link-row border border-[#f0f2f6] my-2 p-3 flex justify-center w-full">
                            <span class="grid justify-center text-left">
                                <b>กำลังโหลดข้อมูล</b>
                            </span>
                        </button>
                    </div>

                    <div v-else-if="repaired.length != 0" class="max-h-36 overflow-y-auto pr-1 my-2 space-y-2">
                        <button class="link-row border border-[#f0f2f6] my-2 p-3 flex justify-between w-full"
                            onclick="viewVehicle(1)" v-for="r in repaired">
                            <span class="grid justify-start text-left">
                                <b>{{ r.id }} · </b>
                                <small>{{ new Date(r.created_at).toISOString().slice(0, 10) }} {{
                                    r.vehicle_licence_plate
                                }}</small>
                            </span>
                            <span class="place-self-center">{{ r.status }} · ดู →</span>
                        </button>
                    </div>

                    <div v-else class=" pr-1 my-2 space-y-2">
                        <button class="link-row border border-[#f0f2f6] my-2 p-3 flex justify-center w-full">
                            <span class="grid justify-center text-left">
                                <b>ไม่พบข้อมูลใบซ่อม</b>
                            </span>
                        </button>
                    </div>

                </div>

                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" class="rounded-lg border px-4 py-2 text-sm cursor-pointer"
                        @click="closeCustomerInfoModal">
                        ยกเลิก
                    </button>
                    <button type="submit" class="rounded-lg bg-[#3568e8] px-4 py-2 text-sm text-white cursor-pointer"
                        @click="openEditCustomerModal">
                        แก้ไขข้อมูล
                    </button>
                </div>
            </form>
        </div>
    </div>

    <AddCustomerMedal ref="EditCustomerMedal" @update="UpdateCustomerData" />
    <AddVehicleMedal ref="AddVehicleMedalRef" @AddSuccess="fetchVehicles" />
</template>