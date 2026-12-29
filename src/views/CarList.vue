<script setup lang="ts">
import { ref, onMounted } from 'vue'

import { supabase } from '../stores/supabaseClient'
import AddVehicleMedal from '@/stores/AllMedal/AddVehicleMedal.vue'
import VehicleInfoMedal from '@/stores/AllMedal/VehicleInfoMedal.vue'
import CustomerInfoMedal from '@/stores/AllMedal/CustomerInfoMedal.vue'

import { useRouter } from 'vue-router'

const router = useRouter()
const isLoading = ref(false);
const successMessage = ref<string | null>(null)

const vehicles = ref<any[]>([]);
const errorMessage = ref<string | null>(null);
const searchQuery = ref('')

const fetchVehicles = async () => {
    isLoading.value = true
    const { data, error } = await supabase
        .from('vehicles')
        .select('*')

    isLoading.value = false
    if (error) {
        console.error('Error fetching customers:', error)
        errorMessage.value = error.message
    } else {
        vehicles.value = data
    }
}

// สั่งให้ดึงข้อมูลทันทีเมื่อคอมโพเนนต์ถูกโหลดขึ้นมาแสดงผล
onMounted(() => {
    fetchVehicles()
})
//////////////////////////////
//เปิดปิด modal


////////////////////////////////////////////////////////
const AddVehicleMedalRef = ref<typeof AddVehicleMedal>()

const openAddVehicleModal = () => {
    AddVehicleMedalRef.value?.openAddVehicleModal()
}
///////////////////////////////////////////////////////
const VehicleInfoMedalRef = ref<typeof VehicleInfoMedal>()
const CustomerInfoMedalRef = ref<typeof CustomerInfoMedal>()
const openVehicleDetail = (vehicle: any) => {
    if (VehicleInfoMedalRef.value && vehicle) {
        VehicleInfoMedalRef.value?.OpenInfoFromVehicleList(vehicle)
    }
}
const openCustomerDetailWithId = (customerId: number) => {
    CustomerInfoMedalRef.value?.OpenInfoWithCustomerId(customerId)
}
const openVehicleDetailWithId = (vehicleId: number) => {
    VehicleInfoMedalRef.value?.OpenInfoWithVehicleId(vehicleId)
}
const UpdateVehicle = (vehicle: any) => {
    if (!vehicle?.id) return

    vehicles.value = vehicles.value.map((v) =>
        v.id === vehicle.id ? vehicle : v
    )

}
///////////////////////////////////////////////////////////////////

</script>

<template>
    <main>
        <div class="m-6">
            <div class="flex justify-between mb-5">
                <div class="">
                    <h2 class="text-lg font-bold">ข้อมูลลูกค้า</h2>
                    <p class="text-xs">ชื่อ เบอร์โทร และหมายเหตุ</p>
                </div>
                <div>
                    <div>{{ successMessage }}</div>
                    <div>{{ errorMessage }}</div>
                </div><button class="justify-self-end bg-[#3568e8] border px-4 rounded-xl text-white  cursor-pointer"
                    @click="openAddVehicleModal">＋
                    เพิ่มข้อมูลรถยนต์</button>
            </div>
            <div class="text-center border-blue-500 md:border-green-500">
                <div class="panel  bg-white border rounded-xl border-[#e9edf3] p-5">

                    <div class="toolbar  flex justify-center mb-4">
                        <div class="search  w-full"><input id="cq" v-model="searchQuery"
                                placeholder="ค้นหาชื่อ หรือเบอร์โทร" @input="fetchVehicles" type="text"
                                class="w-full p-2 rounded-md border-[#e4e9f0] border"></div>
                    </div>
                    <div id="customerRows ">
                        <div class="table-wrap text-left">
                            <table class="data-table w-full ">
                                <thead class="justify-items-start">
                                    <tr class="bg-[#f4f6fa] ">
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ข้อมูลเจ้าของ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ป้ายทะบียน </th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ยี่ห้อ และรุ่นรถ
                                        </th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">เลขตัวถัง</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">หมายเหตุ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="v in vehicles" :key="v.id"
                                        class="hover:bg-[#f4f6fa] border-b border-b-[#f0f2f6]">
                                        <td class=" p-3 text-xs "><b>{{ v.owner_name }} {{ v.owner_phone_num
                                        }}</b></td>
                                        <td class=" p-3 text-xs">{{ v.license_plate }}</td>
                                        <td class=" p-3 text-xs">{{ v.brand }} {{ v.model }}</td>
                                        <td class=" p-3 text-xs">{{ v.chassis_number }}</td>
                                        <td class=" p-3 text-xs">{{ v.notation != null ? v.notation : "-" }}</td>
                                        <td class="">
                                            <div class="row-actions"><button
                                                    class="bg-[#e5e5e5] text-[#637187] p-2 text-xs rounded-md cursor-pointer"
                                                    @click="openVehicleDetail(v)">ดูรายละเอียด</button></div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>

        </div>
        <AddVehicleMedal ref="AddVehicleMedalRef" @AddSuccess="fetchVehicles" />
        <VehicleInfoMedal ref="VehicleInfoMedalRef" @update="UpdateVehicle" @open-customer="openCustomerDetailWithId" />
        <CustomerInfoMedal ref="CustomerInfoMedalRef" @open-vehicle="openVehicleDetailWithId" />
    </main><!--
    <main>
        <header class="h-1/6 grid grid-cols-7 gap-4 m-4">
            <div class="text-center content-center h-1/2 self-center col-start-1 border-2 border-gray-400 rounded-lg">
                <h1 v-show="isLoading">กำลังโหลด</h1>
                <h1 v-show="!isLoading">โหลดเสร็จแล้ว</h1>
            </div>
            <div class="text-center content-center h-full col-start-4">
                <h1>รายชื่อรถยนต์</h1>
            </div>

            <!--<div class="text-center content-center h-1/2 self-center col-start-7 border-2 border-gray-400 rounded-lg">
                <h1 v-on:click="isFilter = !isFilter">การกรองผลลัพธ์</h1>
            </div>
        </header>
        <div v-show="isFilter" :class="[isFilter ? 'h-9/12' : 'h-0/12']">
            <div class="text-center border-blue-500 md:border-green-500">
                <h1>ตัวเลือกการกรอง</h1>
            </div>

        </div>

        <hr>
        <div :class="[isFilter ? 'h-1/12' : 'h-10/12']">
            <div class="text-center border-blue-500 md:border-green-500 m-4">
                <h1>ข้อมูล</h1>
                <!-- From Uiverse.io by Deri-Kurniawan 
                <div class="flex flex-row gap-2" v-show="isLoading">
                    <div class="flex flex-col gap-2">
                        <div class="animate-pulse bg-gray-300 w-36 h-5 rounded-full"></div>
                    </div>
                </div>

                <ul class="grid grid-cols-3 gap-4">
                    <li v-for="v in vehicles" :key="v.id" class="border-2 border-gray-400 rounded-lg">
                        <span>{{ v.brand }} ({{ v.license_plate }})</span>
                        <div @click="openVehicleDetail(v.id)">กด</div>
                    </li>
                </ul>
            </div>

        </div>
    </main>-->
</template>