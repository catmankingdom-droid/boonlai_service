<script setup lang="ts">
import { ref, computed } from 'vue'

import { supabase } from '../supabaseClient'
import AddCustomerMedal from './AddCustomerMedal.vue';

/*const goToCustomerList = () => {
    router.push('/customerlist')
}*/
const emit = defineEmits<{ (e: 'AddSuccess'): void, (e: 'AddSuccessWithData', created: CreatedVehicle): void, (e: 'update', created: any): void }>()
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null)
//////////////////////////////
//เปิดปิด modal
const isAddVehicleOpen = ref(false)

const openAddVehicleModal = () => {
    isAddVehicleOpen.value = true
}

const openAddVehicleModalWithCustomerData = (customer: any) => {
    selectCustomer(customer)
    isAddVehicleOpen.value = true
}

const closeAddVehicleModal = () => {
    isAddVehicleOpen.value = false
}

const submitForm = () => {
    if (isEditVehicle.value) {
        customerEditButton()
    } else {
        vehicleAddButton()
    }
}
////////////////////////////////////////////////////////
////จัดการข้อมูลรถยนต์ที่จะบันทึก
const customer_id = ref<number>(0)
const owner_name = ref('')
const owner_phone_num = ref('')

const license_plate = ref('')
const brand = ref('')
const model = ref('')
const chassis_number = ref('')
const notation = ref('')
//////////////////////////////////////////////////////////
//จัดการข้อมูลลูกค้า
const customerList = ref<any[]>([])
const isSelectCustomer = ref(false)
const isLoading = ref(false);
const searchQuery = ref('')
let searchTimeout: number | undefined = 0

const openSelectCustomer = () => {
    isSelectCustomer.value = true
}

const closeSelectCustomer = () => {
    isSelectCustomer.value = false
}

const selectCustomer = (selectedCustomer: any) => {
    searchQuery.value = (selectedCustomer.name ? selectedCustomer.name : "") + " " + (selectedCustomer.phone_num ? selectedCustomer.phone_num : "") + " " + (selectedCustomer.notation ? selectedCustomer.notation : "")
    customer_id.value = selectedCustomer.id
    owner_name.value = selectCustomer.name
    owner_phone_num.value = selectedCustomer.phone_num
    isSelectCustomer.value = false
}
const fetchCustomers = async () => {
    isLoading.value = true
    errorMessage.value = null

    const q = searchQuery.value.trim()
    clearTimeout(searchTimeout)
    let query = supabase
        .from('customers')
        .select('id,name,phone_num,notation')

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

        customerList.value = data ?? []
    }, 300)
}
const getCreateCustomer = (customerData: any) => {
    selectCustomer(customerData)
}
////////////////////////////////////////////////////////
//AddCustomerMedal

const AddCustomerMedalRef = ref<typeof AddCustomerMedal>()


const openAddCustomerModal = () => {
    AddCustomerMedalRef.value?.openAddCustomerModal()
}
//////////////////////////////////////////////////////////////
//จัดการหัวข้อยี่ห้อและรุ่นรถ
const brandList = ref<string[]>(['Toyota', 'Honda', 'Isuzu', 'Mitsubishi', 'Nissan', 'Mazda', 'Suzuki'])
const modelList = ref({
    Toyota: [
        'Yaris ATIV', 'Yaris Hatchback', 'Corolla Altis', 'Camry', 'Yaris Cross',
        'Corolla Cross', 'bZ4X', 'Fortuner', 'Hilux Revo', 'Hilux Travo',
        'Hilux Travo-e', 'Hilux Champ', 'Veloz', 'Innova Zenix', 'Alphard',
        'Vellfire', 'Commuter', 'Majesty', 'Hiace', 'GR Yaris',
        'GR Corolla', 'GR86', 'GR Supra', 'Land Cruiser FJ', 'Land Cruiser 300',
    ],
    Honda: [
        'City Sedan', 'City Hatchback', 'Civic', 'Civic Type R', 'Accord',
        'WR-V', 'HR-V', 'CR-V', 'BR-V', 'e:N1',
        'e:N2', 'Avancier', 'Super-ONE',
    ],
    Isuzu: ['D-Max', 'D-Max EV', 'MU-X'],
    Mitsubishi: [
        'Mirage', 'Attrage', 'XFORCE', 'Xpander', 'Xpander Cross',
        'Triton', 'Pajero', 'Pajero Sport',
    ],
    Nissan: ['Almera', 'Kicks', 'Serena', 'Terra', 'Navara', 'GT-R'],
    Mazda: [
        'Mazda2', 'Mazda3', 'CX-3', 'CX-30', 'CX-5',
        'CX-8', 'Mazda 6e', 'CX-6e', 'MX-5',
    ],
    Suzuki: ['Swift', 'Celerio', 'Ciaz', 'Ertiga', 'XL7', 'Carry', 'Jimny', 'e Vitara'],
})
const isSelectBrand = ref(false)

const openSelectBrand = () => {
    isSelectBrand.value = true
}

const closeSelectBrand = () => {
    isSelectBrand.value = false
}

const selectBrand = (selectedBrand: string) => {
    brand.value = selectedBrand
    isSelectBrand.value = false
}
const selectBrandList = computed(() => {
    const keyword = brand.value.trim().toLowerCase()
    if (!keyword) return brandList.value
    return brandList.value.filter((item) => item.toLowerCase().includes(keyword))
})

const isSelectModel = ref(false)

const openSelectModel = () => {
    isSelectModel.value = true
}

const closeSelectModel = () => {
    isSelectModel.value = false
}

const selectModel = (selectedModel: string) => {
    model.value = selectedModel
    isSelectModel.value = false
}
const selectModelList = computed(() => {
    const target = (brand.value || '').trim().toLowerCase()
    const matchedKey = (Object.keys(modelList.value) as Array<keyof typeof modelList.value>).find(
        (key) => key.toLowerCase() === target
    )
    return matchedKey ? modelList.value[matchedKey] : []
})
/////////////////////////////////////////////////////////////////
//บันทึกข้อมูลรถลงฐานข้อมูล

export interface VehicleFormData {
    customer_id: number
    brand: string | null
    model: string | null
    license_plate: string
    chassis_number: string
    owner_name: string
    owner_phone_num: string
    notation: string | null
}

export interface CreatedVehicle extends VehicleFormData {
    id: number
}
const getPayload = (): VehicleFormData => ({
    brand: brand.value.trim(), model: model.value.trim(),
    license_plate: license_plate.value.trim(), chassis_number: chassis_number.value.trim(),
    customer_id: customer_id.value, owner_name: owner_name.value.trim(),
    owner_phone_num: owner_phone_num.value.trim(), notation: notation.value.trim()
})

const clearInputs = () => {
    brand.value = ''
    model.value = ''
    license_plate.value = ''
    chassis_number.value = ''
    customer_id.value = 0
    owner_name.value = ''
    owner_phone_num.value = ''
    notation.value = ''
}

const vehicleAddButton = async () => {
    errorMessage.value = null
    successMessage.value = null
    if (customer_id.value == 0) {
        errorMessage.value = "ยังไม่กดเลือกเจ้าของรถ"
    }
    const { data, error } = await supabase
        .from('vehicles')
        .insert(getPayload())
        .select()
        .single()


    if (error) {
        console.error('Error inserting customer:', error)
        errorMessage.value = error.message
        return null
    }

    successMessage.value = 'บันทึกข้อมูลลูกค้าเรียบร้อยแล้ว'
    const created: CreatedVehicle = {
        ...(data as Omit<CreatedVehicle, 'id'>),
        id: data.id,
    }
    emit("AddSuccess")
    emit("AddSuccessWithData", created)
    clearInputs()
    closeAddVehicleModal()

}
////////////////////////////////////////////////////////////////
//แก้ไขข้อมูลรถ
const isEditVehicle = ref(false)
const oldVehicleData = ref<({ id: number, customer_id: number, brand: string, model: string, license_plate: string, chassis_number: string, owner_name: string, owner_phone_num: string, notation: string | null })>()

const openEditVehicleModal = (getVehicle: any) => {
    openAddVehicleModal()
    isEditVehicle.value = true

    oldVehicleData.value = getVehicle

    customer_id.value = getVehicle.customer_id
    owner_name.value = getVehicle.owner_name
    owner_phone_num.value = getVehicle.owner_phone_num
    searchQuery.value = (getVehicle.owner_name ? getVehicle.owner_name : "") + " " + (getVehicle.owner_phone_num ? getVehicle.owner_phone_num : "")

    license_plate.value = getVehicle.license_plate
    brand.value = getVehicle.brand
    model.value = getVehicle.model
    chassis_number.value = getVehicle.chassis_number
    notation.value = getVehicle.notation

}

const customerEditButton = async () => {
    if (!oldVehicleData.value?.id) return

    const updates: Record<string, string | null> = {}

    if (owner_name.value.trim() !== (oldVehicleData.value.owner_name ?? '')) {
        updates.owner_name = owner_name.value.trim() || null
    }
    if (owner_phone_num.value.trim() !== (oldVehicleData.value.owner_phone_num ?? '')) {
        updates.owner_phone_num = owner_phone_num.value.trim() || null
    }
    if (license_plate.value.trim() !== (oldVehicleData.value.license_plate ?? '')) {
        updates.license_plate = license_plate.value.trim() || null
    }
    if (brand.value.trim() !== (oldVehicleData.value.brand ?? '')) {
        updates.brand = brand.value.trim() || null
    }
    if (model.value.trim() !== (oldVehicleData.value.model ?? '')) {
        updates.model = model.value.trim() || null
    }
    if (chassis_number.value.trim() !== (oldVehicleData.value.chassis_number ?? '')) {
        updates.chassis_number = chassis_number.value.trim() || null
    }
    if (notation.value.trim() !== (oldVehicleData.value.notation ?? '')) {
        updates.notation = notation.value.trim() || null
    }

    if (Object.keys(updates).length === 0) {
        isEditVehicle.value = false
        closeAddVehicleModal()
        return
    }

    const { data, error } = await supabase
        .from('vehicles')
        .update(updates)
        .eq('id', oldVehicleData.value.id)
        .select()
        .single()

    if (error) {
        console.error('Error updating customer:', error)
        return
    }

    if (data) {
        emit('update', data)
    }
    closeAddVehicleModal()
}
////////////////////////////////////////////////////////////////
defineExpose({ openAddVehicleModal, openEditVehicleModal, openAddVehicleModalWithCustomerData })
</script>

<template>
    <!-- modal สำหรับเพิ่มรายชื่อลูกค้า -->
    <div v-if="isAddVehicleOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 w-80%"
        @click.self="closeAddVehicleModal">
        <!-- ตัวกล่อง Modal -->
        <div class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl text-left">
            <div class="flex items-center justify-between border-b pb-3 mb-4">
                <h3 class="text-lg font-bold">{{ isEditVehicle ? 'แก้ไข' : 'เพิ่ม' }}ข้อมูลรถยนต์</h3>
                <div>
                    <h1>{{ errorMessage }}</h1>
                    <h1>{{ successMessage }}</h1>
                </div>

                <button type="button" class="text-gray-400 hover:text-gray-700 cursor-pointer"
                    @click="closeAddVehicleModal">
                    ✕
                </button>
            </div>


            <form @submit.prevent="submitForm" class="space-y-4">
                <div class=" grid grid-col-2 gap-4">
                    <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////// -->
                    <div class="col-start-1 col-span-2 relative">

                        <label class="block text-xs font-medium mb-1 text-[#66748a]">เจ้าของรถ</label>
                        <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกชื่อหรือเบอร์โทรลูกค้า" @focus="openSelectCustomer" @input="fetchCustomers"
                            v-model="searchQuery" @blur="closeSelectCustomer" />
                        <div v-if="isSelectCustomer"
                            class="max-h-36 overflow-y-auto absolute left-0 right-0 mt-1 bg-white border border-[#e4e9f0] rounded-md shadow-lg z-20">
                            <ul v-if="customerList.length > 0" class="divide-y divide-[#f0f2f6] text-sm">
                                <li v-for="item in customerList" :key="item.id ?? item.name">
                                    <button type="button"
                                        class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                        @mousedown.prevent="selectCustomer(item)">
                                        {{ item.name }} {{ item.phone_num }} {{ item.notation }}
                                    </button>
                                </li>
                            </ul>
                            <ul class="divide-y divide-[#f0f2f6] text-sm">
                                <li>
                                    <button type="button"
                                        class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                        @mousedown.prevent="openAddCustomerModal">
                                        เพิ่มรายชื่อลูกค้าใหม่
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////// -->
                    <div class="col-start-1">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ทะเบียนรถ</label>
                        <input type="text" class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกทะเบียนรถ" v-model="license_plate" />
                    </div>
                    <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////// -->
                    <div class="col-start-2 relative">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">ยี่ห้อรถ</label>
                        <input class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="เลือกจากรายการหรือกรอกยี่ห้อรถ" v-model="brand" @focus="openSelectBrand"
                            @blur="closeSelectBrand" />
                        <div v-if="isSelectBrand"
                            class="max-h-36 overflow-y-auto absolute left-0 right-0 mt-1 bg-white border border-[#e4e9f0] rounded-md shadow-lg z-20">
                            <ul v-if="selectBrandList.length > 0" class="divide-y divide-[#f0f2f6] text-sm">
                                <li v-for="item in selectBrandList" :key="item">
                                    <button type="button"
                                        class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                        @mousedown.prevent="selectBrand(item)">
                                        {{ item }}
                                    </button>
                                </li>
                            </ul>

                        </div>
                    </div>
                    <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////// -->
                    <div class="col-start-1 relative">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">รุ่นรถ</label>
                        <input class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="เลือกจากรายการหรือกรอกรุ่นรถ" v-model="model" @focus="openSelectModel"
                            @blur="closeSelectModel" />
                        <div v-if="isSelectModel"
                            class="max-h-36 overflow-y-auto absolute left-0 right-0 mt-1 bg-white border border-[#e4e9f0] rounded-md shadow-lg z-20">
                            <ul v-if="selectModelList.length > 0" class="divide-y divide-[#f0f2f6] text-sm ">
                                <li v-for="item in selectModelList" :key="item">
                                    <button type="button"
                                        class="w-full px-3 py-2 text-left hover:bg-[#f4f6fa] cursor-pointer bg-white"
                                        @mousedown.prevent="selectModel(item)">
                                        {{ item }}
                                    </button>
                                </li>
                            </ul>
                        </div>

                    </div>
                    <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////// -->
                    <div class="col-start-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">เลขตัวถัง</label>
                        <input class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm" placeholder="กรอกเลขตัวถัง"
                            v-model="chassis_number" @focus="" />

                    </div>
                    <div class="col-start-1 col-span-2">
                        <label class="block text-xs font-medium mb-1 text-[#66748a]">หมายเหตุ</label>
                        <textarea class="w-full rounded-md border border-[#e4e9f0] p-2 text-sm"
                            placeholder="กรอกหมายเหตุเพิ่มเติม" v-model="notation" />
                    </div>
                </div>

                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" class="rounded-lg border px-4 py-2 text-sm cursor-pointer"
                        @click="closeAddVehicleModal">
                        ยกเลิก
                    </button>
                    <button type="submit" class="rounded-lg bg-[#3568e8] px-4 py-2 text-sm text-white cursor-pointer">
                        บันทึก
                    </button>
                </div>
            </form>
        </div>
    </div>

    <AddCustomerMedal ref="AddCustomerMedalRef" @AddSuccessWithData="getCreateCustomer" />
</template>