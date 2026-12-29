<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from './supabaseClient' // ปรับ path ตามโปรเจกต์ของคุณ

export interface CustomerOption {
    id: number
    name: string
    phone_num: string
    contact_info: string | null
    address: string | null
}

// ส่งข้อมูลลูกค้าที่ถูกเลือกกลับไปยัง Component แม่ (หน้าฟอร์มกรอกข้อมูลรถ)
const emit = defineEmits<{
    (e: 'select', customer: CustomerOption): void
    (e: 'clear'): void
}>()


const errorMessage = ref<string | null>(null)
const isProcessing = ref(false)

const searchQuery = ref('')
const customers = ref<CustomerOption[]>([])
const isOpen = ref(false)
let searchTimeout: ReturnType<typeof setTimeout> | null = null

// ฟังก์ชันค้นหาแบบหน่วงเวลา (Debounce) เพื่อลดภาระเซิร์ฟเวอร์
const handleInput = () => {
    errorMessage.value = null
    isProcessing.value = true


    if (searchTimeout) {
        clearTimeout(searchTimeout)
    }

    if (!searchQuery.value.trim()) {
        customers.value = []
        isOpen.value = false
        emit('clear') // แจ้งแม่ว่าล้างข้อมูลการเลือกแล้ว
        return
    }

    searchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('customers')
            .select('id, name, phone_num,contact_info,address')
            .ilike('name', `%${searchQuery.value}%`) // ค้นหาเทียบเคียงตัวอักษร
            .limit(5) // จำกัดผลลัพธ์ไม่ให้ Dropdown ยาวเกินไป
        isProcessing.value = false
        if (!error && data) {
            customers.value = data
            isOpen.value = true
        }
    }, 300) // หน่วงเวลา 300 มิลลิวินาทีก่อนค้นหาจริง
}

// ฟังก์ชันเมื่อผู้ใช้คลิกเลือกชื่อลูกค้าจาก Dropdown
const selectCustomer = (customer: CustomerOption) => {
    searchQuery.value = customer.name // แสดงชื่อในช่อง input
    isOpen.value = false // ปิด dropdown
    emit('select', customer) // ส่ง Object ลูกค้าคนนี้กลับไปหน้าฟอร์มรถ
}

const handleFocus = () => {
    if (customers.value.length > 0) {
        isOpen.value = true
    }
}

const forcedCustomerId = (custId: number) => {
    errorMessage.value = null
    isProcessing.value = true
    if (searchTimeout) {
        clearTimeout(searchTimeout)
    }

    searchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('customers')
            .select('id, name, phone_num,contact_info,address')
            .eq('id', custId)
            .single()
        isProcessing.value = false

        if (error) {
            errorMessage.value = error.message
            return null
        }
        if (!error && data) {
            selectCustomer(data)
        }
    }, 300)

}

defineExpose({
    forcedCustomerId,
})
</script>

<template>

    <div class="autocomplete-wrapper" style="position: relative; width: 100%;">
        <div v-if="isProcessing" class="text-sm text-blue-600 font-medium">
            กำลังบันทึกข้อมูล...
        </div>
        <div v-if="errorMessage" class="text-sm text-red-600 font-medium">
            {{ errorMessage }}
        </div>
        <!-- ช่องกรอกค้นหา -->


        <input type="text" v-model="searchQuery" @input="handleInput" placeholder="พิมพ์ชื่อหรือนามสกุลลูกค้า..."
            style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.95rem; outline: none;"
            @focus="handleFocus" />

        <!-- รายการ Dropdown ผลลัพธ์ -->
        <ul v-if="isOpen && customers.length > 0"
            style="position: absolute; top: 100%; left: 0; right: 0; background: #ffffff; border: 1px solid #d1d5db; border-top: none; border-radius: 0 0 6px 6px; list-style: none; padding: 0; margin: 0; z-index: 20; max-height: 220px; overflow-y: auto; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
            <li v-for="cust in customers" :key="String(cust.id)" @click="selectCustomer(cust)"
                style="padding: 10px 14px; cursor: pointer; border-bottom: 1px solid #f3f4f6; transition: background 0.2s;"
                @mouseenter="($event.target as HTMLElement).style.background = '#f9fafb'"
                @mouseleave="($event.target as HTMLElement).style.background = '#ffffff'">
                <div style="font-weight: 600; color: #1f2937;">{{ cust.name }}</div>
                <div style="font-size: 0.85rem; color: #6b7280;">เบอร์โทร: {{ cust.phone_num || 'ไม่มีข้อมูลเบอร์โทร' }}
                </div>
            </li>
        </ul>

        <!-- กรณีพิมพ์ค้นหาแล้วไม่พบข้อมูล -->
        <div v-if="isOpen && searchQuery.trim() && customers.length === 0"
            style="position: absolute; top: 100%; left: 0; right: 0; background: #ffffff; border: 1px solid #d1d5db; border-radius: 0 0 6px 6px; padding: 12px; text-align: center; color: #9ca3af; z-index: 20; font-size: 0.9rem;">
            ไม่พบรายชื่อลูกค้าในระบบ
        </div>
    </div>
</template>