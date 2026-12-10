<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from "../supabaseClient"

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)



const searchQuery = ref('')

interface solutionChoice {
    id: number
    name: string
    suggested_part_id: number | null
}

const dataInSearchQuery = ref<solutionChoice | null>(null)

const results = ref<solutionChoice[]>([])

const isOpen = ref(false)

let searchTimeout: ReturnType<typeof setTimeout> | null = null

export interface solutionsFormData {
    name: string
    suggested_part_id: number | null
}

export interface Createdsolutions extends solutionsFormData {
    id: number
}

const emit = defineEmits<{ //เมื่อมีการกระทำในcomponentลูก ลูกจะส่งข้อมูลออกไป
    (e: 'created', customer: Createdsolutions): void
}>()

const handleInput = () => {
    errorMessage.value = null
    dataInSearchQuery.value = null

    if (searchTimeout) {
        clearTimeout(searchTimeout)
    }

    if (!searchQuery.value.trim()) {
        results.value = []
        isOpen.value = false
        return
    }

    searchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('solutions')
            .select('id, name, suggested_part_id')
            .ilike('name', `%${searchQuery.value.trim()}%`)
            .limit(5)

        if (error) {
            console.error(`Error searching solutions:`, error)
            errorMessage.value = error.message
            return
        }

        if (data) {
            results.value = data
            isOpen.value = true
        }
    }, 300)
}

const selectChoice = (solution: solutionChoice) => {
    searchQuery.value = solution.name
    dataInSearchQuery.value = solution
    isOpen.value = false
}

const handleFocus = () => {
    if (results.value.length > 0) {
        isOpen.value = true
    }
}


const clearField = () => {
    dataInSearchQuery.value = null
    searchQuery.value = ""
}

const submitForm = async (): Promise<Createdsolutions | null> => {
    errorMessage.value = null
    successMessage.value = null

    // 1. กรณีเลือกข้อมูลเดิมจากฐานข้อมูลไว้แล้ว -> คืน plain object ที่มี { id, name }
    if (dataInSearchQuery.value) {
        const existing: Createdsolutions = { ...dataInSearchQuery.value }
        clearField()
        return existing
    }

    // 2. กรณีไม่ได้เลือกจากลิสต์ แต่มีข้อความพิมพ์ใหม่ -> insert ลงตาราง symptoms
    const trimmedName = searchQuery.value.trim()
    if (!trimmedName) {
        return null
    }

    isProcessing.value = true
    const { data, error } = await supabase
        .from('solutions')
        .insert({ name: trimmedName })
        .select('id, name, suggested_part_id')
        .single()
    isProcessing.value = false

    if (error || !data) {
        console.error('Error inserting solution:', error)
        errorMessage.value = error?.message ?? 'ไม่สามารถบันทึกข้อมูลอาการเสียได้'
        return null
    }

    const created: Createdsolutions = {
        id: data.id,
        name: data.name,
        suggested_part_id: null
    }

    successMessage.value = 'บันทึกข้อมูลอาการเสียเรียบร้อยแล้ว'
    emit('created', created)
    clearField()

    return created
}

const changeTo = (data: Createdsolutions) => {
    dataInSearchQuery.value = data
    searchQuery.value = data.name
}

defineExpose({ clearField, submitForm, changeTo })
</script>

<template>
    <form @submit.prevent="submitForm" class="space-y-3 w-full">
        <div v-if="isProcessing" class="text-sm text-blue-600 font-medium">
            กำลังบันทึกข้อมูล...
        </div>
        <div v-if="errorMessage" class="text-sm text-red-600 font-medium">
            {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="text-sm text-green-600 font-medium">
            {{ successMessage }}
        </div>

        <!-- เรียงแนวนอน 3 ช่องเท่าๆ กัน ไม่ตกบรรทัด -->

        <div class="autocomplete-wrapper relative flex-1 min-w-0">
            <input type="text" v-model="searchQuery" @input="handleInput" @focus="handleFocus"
                placeholder="พิมพ์การแก้ปัญหาของรถยนต์"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

            <ul v-if="isOpen && results.length > 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                <li v-for="solute in results" :key="solute.id" @click="selectChoice(solute)"
                    class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                    <div class="font-semibold text-gray-800">{{ solute.name }}</div>
                </li>
            </ul>

            <div v-if="isOpen && searchQuery.trim() && results.length === 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-md p-3 text-center text-gray-400 z-20 text-sm">
                ไม่พบการแก้ปัญหาในระบบ <button type="button" @click="isOpen = false"
                    class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                    กดเพื่อปิด
                </button>
            </div>
        </div>
    </form>
    <!--<div class="autocomplete-wrapper relative flex-1 min-w-0">
        <div>{{ results.symptoms }}</div>
        <div>{{ results.solutions }}</div>
        <div>{{ results.solutions }}</div>
    </div>-->

</template>