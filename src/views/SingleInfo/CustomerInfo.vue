<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/stores/supabaseClient.ts'
import CreatedCustomer from '@/stores/CustomerForm.vue'
import CreatedCar from "@/stores/CarForm.vue"
import CreatedRepair from "@/views/RepairForm.vue"

const errorMessage = ref<string | null>(null);
const isProcessing = ref(false)

const route = useRoute()

/*export interface CustomerFormData {
    name: string
    phone_num: string
    contact_info: string | null
    address: string | null
}

export interface CreatedCustomer extends CustomerFormData {
    id: number
}*/
const customer = ref<typeof CreatedCustomer | null>(null)
const newcustomerdata = ref<typeof CreatedCustomer | null>(null)
const vehicles = ref<typeof CreatedCar[] | null>(null)
const repairTimes = ref<typeof CreatedRepair[] | null>(null)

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


const fetchCustomerById = async (id: string | string[]) => {
    isProcessing.value = true
    const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', Number(id))
        .single()

    if (!error) {
        customer.value = data
        newcustomerdata.value = data
    }
    isProcessing.value = false
    await fetchVehicleById(id)
    await fetchRepairById(id)
}
const fetchVehicleById = async (id: string | string[]) => {
    isProcessing.value = true
    const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('customer_id', Number(id))


    if (!error) {
        vehicles.value = data
    }
    isProcessing.value = false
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
            fetchCustomerById(newId)
        }
    },
    { immediate: true }
)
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
        <div class="h-5/6  gap-4 m-4"> <!-- grid grid-cols-7 -->
            <div class=""> <!-- col-span-6 -->
                <div v-if="newcustomerdata" class="flex  gap-4 m-4">
                    <div class="flex-auto ">
                        <label class="block font-semibold mb-1">ชื่อลูกค้า</label>
                        <input type="text" required v-model="newcustomerdata.name"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกชื่อลูกค้าตรงนี้" />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">เบอร์โทร</label>
                        <input type="text" required v-model="newcustomerdata.phone_num"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกเบอร์โทรลูกค้าตรงนี้" />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">ช่องทางการติดต่อ</label>
                        <input type="text" v-model="newcustomerdata.contact_info"
                            class="border-2 rounded px-3 py-2 w-full" placeholder="กรอกช่องทางการติดต่อตรงนี้" />
                    </div>

                    <div class="flex-auto">
                        <label class="block font-semibold mb-1">ที่อยู่</label>
                        <input type="text" v-model="newcustomerdata.address" class="border-2 rounded px-3 py-2 w-full"
                            placeholder="กรอกที่อยู่ลูกค้าตรงนี้" />
                    </div>
                </div>
                <div v-else>
                    <h2>ไม่พบข้อมูลลูกค้าดังกล่าว</h2>
                </div>
            </div>
            <div class=""> <!-- col-span-4 -->
                <div v-if="vehicles" class="gap-4 m-4 h-30%">
                    ข้อมูลการนำรถเข้ามาใช้บริการ รวม {{ vehicles.length }} คัน
                    <ul v-if="vehicles.length > 0"
                        class="border-2 rounded px-3 py-2 w-full grid grid-cols-7 gap-2 max-h-64 overflow-y-auto"">
                        <li v-for="vehic in vehicles" :key="vehic.id" @click="" class=" rounded">
                        <div style=" font-weight: 600; color: #1f2937;">{{ vehic.license_plate }}
                        </div>
                        <div style="font-size: 0.85rem; color: #6b7280;">ยี่ห้อรถ: {{ vehic.brand || 'ไม่มีข้อมูล'
                        }}
                        </div>
                        <div style="font-size: 0.85rem; color: #6b7280;">รุ่นรถ: {{ vehic.model || 'ไม่มีข้อมูล' }}
                        </div>
                        </li>
                    </ul>
                    <div v-else class="border-2 rounded px-3 py-2 w-full gap-2 content-center">
                        <div class="col-span-2 ">บุคคลนี้ไม่มีรถในระบบ</div>
                    </div>
                </div>
                <div v-else>
                    <h2>ไม่พบข้อมูลการนำรถเข้ามาใช้บริการ</h2>
                </div>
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