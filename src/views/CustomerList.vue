<script setup lang="ts">
import { ref, onMounted } from 'vue'

import { supabase } from '../stores/supabaseClient'
import { useRouter } from 'vue-router'
import CustomerInfoMedal from '@/stores/AllMedal/CustomerInfoMedal.vue'
import AddCustomerMedal from '@/stores/AllMedal/AddCustomerMedal.vue'
import VehicleInfoMedal from '@/stores/AllMedal/VehicleInfoMedal.vue'

const router = useRouter()

/*const goToCustomerList = () => {
    router.push('/customerlist')
}*/
const isLoading = ref(false);

const customers = ref<any[]>([]);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null)

const searchQuery = ref('')
let searchTimeout: number | undefined = 0


const fetchCustomers = async () => {
    isLoading.value = true
    errorMessage.value = null

    const q = searchQuery.value.trim()
    clearTimeout(searchTimeout)
    let query = supabase
        .from('customers')
        .select('*')

    if (q) {
        const filters = [
            `name.ilike.%${q}%`,
            `phone_num.ilike.%${q}%`,
        ]
        query = query.or(filters.join(','))
    }
    searchTimeout = setTimeout(async () => {
        const { data, error } = await query.order('id', { ascending: false }).limit(10)

        isLoading.value = false
        if (error) {
            console.error('Error fetching customers:', error)
            errorMessage.value = error.message
            return
        }

        customers.value = data ?? []
    }, 300)
}

// สั่งให้ดึงข้อมูลทันทีเมื่อคอมโพเนนต์ถูกโหลดขึ้นมาแสดงผล
onMounted(() => {
    fetchCustomers()
})

////////////////////////////////////////////////////////
//AddCustomerMedal

const AddCustomerMedalRef = ref<typeof AddCustomerMedal>()


const openAddCustomerModal = () => {
    AddCustomerMedalRef.value?.openAddCustomerModal()
}
////////////////////////////////////////////////////////////////
//customerInfoMedal
const CustomerInfoMedalRef = ref<typeof CustomerInfoMedal>()
const VehicleInfoMedalRef = ref<typeof VehicleInfoMedal>()
const openCustomerDetail = (customer: any) => {
    if (CustomerInfoMedalRef.value && customer) {
        CustomerInfoMedalRef.value?.OpenInfoFromCustomerList(customer)
    }

}
const openVehicleDetail = (vehicleId: number) => {
    VehicleInfoMedalRef.value?.OpenInfoWithVehicleId(vehicleId)
}
const openCustomerById = (customerId: number) => {
    CustomerInfoMedalRef.value?.OpenInfoWithCustomerId(customerId)
}
const UpdateCustomer = (customer: any) => {
    if (!customer?.id) return

    customers.value = customers.value.map((c) =>
        c.id === customer.id ? customer : c
    )

}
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
                    @click="openAddCustomerModal">＋
                    เพิ่มลูกค้า</button>
            </div>
            <div class="text-center border-blue-500 md:border-green-500">
                <div class="panel  bg-white border rounded-xl border-[#e9edf3] p-5">

                    <div class="toolbar  flex justify-center mb-4">
                        <div class="search  w-full"><input id="cq" v-model="searchQuery"
                                placeholder="ค้นหาชื่อ หรือเบอร์โทร" @input="fetchCustomers" type="text"
                                class="w-full p-2 rounded-md border-[#e4e9f0] border"></div>
                    </div>
                    <div id="customerRows ">
                        <div class="table-wrap text-left">
                            <table class="data-table w-full ">
                                <thead class="justify-items-start">
                                    <tr class="bg-[#f4f6fa] ">
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">ชื่อ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">เบอร์โทร</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">หมายเหตุ</th>
                                        <th class="font-light text-xs p-3 text-[#929dad] font-bold">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="c in customers" :key="c.id"
                                        class="hover:bg-[#f4f6fa] border-b border-b-[#f0f2f6]">
                                        <td class=" p-3 text-xs"><b>{{ c.name }}</b></td>
                                        <td class=" p-3 text-xs">{{ c.phone_num }}</td>
                                        <td class=" p-3 text-xs">{{ c.notation != null ? c.notation : "-" }}
                                        </td>
                                        <td class="">
                                            <div class="row-actions"><button
                                                    class="bg-[#e5e5e5] text-[#637187] p-2 text-xs rounded-md cursor-pointer"
                                                    @click="openCustomerDetail(c)">ดูรายละเอียด</button></div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    </main>

    <!-- modal สำหรับเพิ่มรายชื่อลูกค้า -->
    <AddCustomerMedal ref="AddCustomerMedalRef" @AddSuccess="fetchCustomers" />
    <CustomerInfoMedal ref="CustomerInfoMedalRef" @update="UpdateCustomer" @open-vehicle="openVehicleDetail" />
    <VehicleInfoMedal ref="VehicleInfoMedalRef" @open-customer="openCustomerById" />
</template>
<style scoped></style>