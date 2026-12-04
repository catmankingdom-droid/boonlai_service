<script setup>
import { ref } from 'vue'
import { supabase } from './supabaseClient' // ปรับ path ตามโปรเจกต์ของคุณ

// ส่งข้อมูลลูกค้าที่ถูกเลือกกลับไปยัง Component แม่ (หน้าฟอร์มกรอกข้อมูลรถ)
const emit = defineEmits(['select', 'clear'])



const searchQuery = ref('')
const vehicles = ref([])
const isOpen = ref(false)
let searchTimeout = null

// ฟังก์ชันค้นหาแบบหน่วงเวลา (Debounce) เพื่อลดภาระเซิร์ฟเวอร์
const handleInput = () => {
    clearTimeout(searchTimeout)

    if (!searchQuery.value.trim()) {
        vehicles.value = []
        isOpen.value = false
        emit('clear') // แจ้งแม่ว่าล้างข้อมูลการเลือกแล้ว
        return
    }

    searchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('vehicles')
            .select('id, customer_id, license_plate, brand,model')
            .ilike('license_plate', `%${searchQuery.value}%`) // ค้นหาเทียบเคียงตัวอักษร
            .limit(5) // จำกัดผลลัพธ์ไม่ให้ Dropdown ยาวเกินไป

        if (!error && data) {
            vehicles.value = data
            isOpen.value = true
        }
    }, 300) // หน่วงเวลา 300 มิลลิวินาทีก่อนค้นหาจริง
}

// ฟังก์ชันเมื่อผู้ใช้คลิกเลือกชื่อลูกค้าจาก Dropdown
const selectVehicle = (vehicle) => {
    searchQuery.value = vehicle.license_plate // แสดงชื่อในช่อง input
    isOpen.value = false // ปิด dropdown
    emit('select', vehicle) // ส่ง Object ลูกค้าคนนี้กลับไปหน้าฟอร์มรถ
}

const handleFocus = () => {
    if (vehicles.value.length > 0) {
        isOpen.value = true
    }
}
</script>

<template>
    <div class="autocomplete-wrapper" style="position: relative; width: 100%;">
        <!-- ช่องกรอกค้นหา -->


        <input type="text" v-model="searchQuery" @input="handleInput" placeholder="พิมพ์ป้ายทะเบียนรถ..."
            style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.95rem; outline: none;"
            @focus="handleFocus" />

        <!-- รายการ Dropdown ผลลัพธ์ -->
        <ul v-if="isOpen && vehicles.length > 0"
            style="position: absolute; top: 100%; left: 0; right: 0; background: #ffffff; border: 1px solid #d1d5db; border-top: none; border-radius: 0 0 6px 6px; list-style: none; padding: 0; margin: 0; z-index: 20; max-height: 220px; overflow-y: auto; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
            <li v-for="vehic in vehicles" :key="vehic.id" @click="selectVehicle(vehic)"
                style="padding: 10px 14px; cursor: pointer; border-bottom: 1px solid #f3f4f6; transition: background 0.2s;"
                @mouseenter="$event.target.style.background = '#f9fafb'"
                @mouseleave="$event.target.style.background = '#ffffff'">
                <div style="font-weight: 600; color: #1f2937;">{{ vehic.license_plate }}</div>
                <div style="font-size: 0.85rem; color: #6b7280;">ยี่ห้อรถ: {{ vehic.brand || 'ไม่มีข้อมูล' }}
                </div>
                <div style="font-size: 0.85rem; color: #6b7280;">รุ่นรถ: {{ vehic.model || 'ไม่มีข้อมูล' }}
                </div>
            </li>
        </ul>

        <!-- กรณีพิมพ์ค้นหาแล้วไม่พบข้อมูล -->
        <div v-if="isOpen && searchQuery.trim() && vehicles.length === 0"
            style="position: absolute; top: 100%; left: 0; right: 0; background: #ffffff; border: 1px solid #d1d5db; border-radius: 0 0 6px 6px; padding: 12px; text-align: center; color: #9ca3af; z-index: 20; font-size: 0.9rem;">
            ไม่พบรายชื่อลูกค้าในระบบ
        </div>
    </div>
</template>