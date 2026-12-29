<script setup lang="ts">
import { ref } from 'vue'

import { supabase } from '../supabaseClient'
import AddVehicleMedal from './AddVehicleMedal.vue';
//import { useRouter } from 'vue-router'
//import { F } from 'vue-router/dist/index-D7ja2BKs.js';


const emit = defineEmits<{
    (e: 'update', vehicle: any): void
    (e: 'open-customer', customerId: number): void
}>()
////////////////////////////////////////////////////////////////
//เปิดปิด modal
const isVehicleInfoOpen = ref(false)

const openVehicleInfoModal = () => {
    isVehicleInfoOpen.value = true
}

const closeVehicleInfoModal = () => {
    isVehicleInfoOpen.value = false
}

const OpenInfoFromVehicleList = (getVehicle: any) => {
    openVehicleInfoModal()

    vehicle.value = getVehicle
    fetchRepaired()
}
///////////////////////////////////////////////////////////////
const openCustomerDetail = () => {
    const customerId = vehicle.value?.customer_id
    if (customerId == null) return

    closeVehicleInfoModal()
    emit('open-customer', customerId)
}
//////////////////////////////////////////////////////////////
const vehicle = ref<({ id: number, customer_id: number, brand: string, model: string, license_plate: string, chassis_number: string, owner_name: string, owner_phone_num: string, notation: string | null })>()
const repaired = ref<any[]>([])
///////////////////////////////////////////////////////////////
//การต้นหาใบซ่อม

let searchTimeout: number | undefined = 0
const findRepairedSearchQuery = ref('')
const isFetchingRepaired = ref(false)
const fetchRepaired = async () => {
    isFetchingRepaired.value = true
    /*isLoading.value = true
    errorMessage.value = null*/

    const q = findRepairedSearchQuery.value.trim()
    clearTimeout(searchTimeout)
    let query = supabase
        .from('repairs')
        .select('id,created_at,vehicle_licence_plate,status,total_prices').eq('vehicle_id', vehicle.value?.id)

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

    searchTimeout = setTimeout(async () => {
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
///////////////////////////////////////////////////////////////
//การแก้ไขข้อมูลรถยนต์
const EditVehicleMedalRef = ref<typeof AddVehicleMedal>()

const openEditVehicleModal = () => {
    EditVehicleMedalRef.value?.openEditVehicleModal(vehicle.value)
}

const UpdateVehicleData = (getVehicle: any) => {
    vehicle.value = getVehicle
    emit('update', vehicle.value)
}
///////////////////////////////////////////////////////////////
let vehicleSearchTimeout: number | undefined = 0
const OpenInfoWithVehicleId = (vehicleId: number) => {
    openVehicleInfoModal()
    repaired.value = []
    clearTimeout(vehicleSearchTimeout)


    vehicleSearchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('vehicles')
            .select('*').eq('id', vehicleId).single()

        //isLoading.value = false
        if (error) {
            console.error('Error fetching vehicls:', error)
            //errorMessage.value = error.message
            return
        }
        if (data) {
            vehicle.value = data
            await fetchRepaired()
        }
    }, 300)
}
///////////////////////////////////////////////////////////////
defineExpose({ OpenInfoFromVehicleList, OpenInfoWithVehicleId })
</script>
<template>

    <div v-if="isVehicleInfoOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80% "
        @click.self="closeVehicleInfoModal">
        <!-- ตัวกล่อง Modal -->
        <div
            class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left max-h-4/5 overflow-y-auto my-2 space-y-2">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <div>
                    <div class="flex">
                        <h3 class="text-lg font-bold">ข้อมูลรถ · {{ vehicle?.license_plate }}</h3>
                    </div>
                    <div class="modal-sub text-xs text-gray-400">รายละเอียดรถยนต์และประวัติการเข้าซ่อม
                    </div>
                </div>
                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closeVehicleInfoModal">
                    ✕
                </button>
            </div>

            <!--///////////////////////////////////////////////// ข้อมูลลูกค้า /////////////////////////////////////////////////-->
            <form @submit.prevent="" class="space-y-4">
                <div class=" grid grid-col-2 gap-4  mb-4 mt-2">

                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">เจ้าของรถ</label>
                        <button class=" text-sm text-[#3568e8] text-left cursor-pointer" @click="openCustomerDetail">
                            <h1>{{ vehicle?.owner_name
                            }} · ดูข้อมูลเจ้าของ →</h1>
                            <h1>{{ vehicle?.owner_phone_num }}</h1>
                        </button>

                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ทะเบียนรถ</label>

                        <b class="w-full text-sm">{{
                            vehicle?.license_plate }}</b>
                    </div>
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ยี่ห้อ / รุ่น</label>

                        <b class="w-full text-sm">{{
                            vehicle?.brand }} {{ vehicle?.model }}</b>
                    </div>

                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">เลขตัวถัง
                        </label>

                        <b class="w-full text-sm">{{
                            vehicle?.chassis_number }}</b>
                    </div>
                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>
                        <b class="w-full text-sm">{{
                            vehicle?.notation }}</b>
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
                        @click="closeVehicleInfoModal">
                        ยกเลิก
                    </button>
                    <button type="submit" class="rounded-lg bg-[#3568e8] px-4 py-2 text-sm text-white cursor-pointer"
                        @click="openEditVehicleModal">
                        แก้ไขข้อมูล
                    </button>
                </div>
            </form>
        </div>
    </div>
    <AddVehicleMedal ref="EditVehicleMedalRef" @update="UpdateVehicleData" />
</template>