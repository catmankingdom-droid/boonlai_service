<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { supabase } from "../supabaseClient"

const wrapperRef = ref<HTMLElement | null>(null)

const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as Node | null
    if (wrapperRef.value && target && !wrapperRef.value.contains(target)) {
        isOpen.value = false
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)



const searchQuery = ref('')

interface solutionChoice {
    id: number
    name: string
    suggested: boolean
    suggested_part_id: number | null
}

const dataInSearchQuery = ref<solutionChoice | null>(null)

const results = ref<solutionChoice[]>([])

const isOpen = ref(false)
const suggestedResults = ref<solutionChoice[]>([])
const combinedResults = computed<solutionChoice[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const filteredSuggested = query
        ? suggestedResults.value.filter((item) => item.name.toLowerCase().includes(query))
        : suggestedResults.value
    const suggestedIds = new Set(filteredSuggested.map((item) => item.id))
    const uniqueSearchResults = results.value.filter((item) => !suggestedIds.has(item.id))
    return [...filteredSuggested, ...uniqueSearchResults]
})

let searchTimeout: ReturnType<typeof setTimeout> | null = null

export interface solutionsFormData {
    name: string
    suggested: boolean
    suggested_part_id: number | null
}

export interface Createdsolutions extends solutionsFormData {
    id: number
}

const emit = defineEmits<{ //เมื่อมีการกระทำในcomponentลูก ลูกจะส่งข้อมูลออกไป
    (e: 'created', customer: Createdsolutions): void
    (e: 'soldata', solution: Createdsolutions): void
    (e: 'solclear'): void
}>()

const addSuggest = async (solutionIds: number[]) => {
    errorMessage.value = null
    suggestedResults.value = []

    if (solutionIds.length === 0) return

    const { data, error } = await supabase
        .from('solutions')
        .select('id, name, suggested_part_id')
        .in('id', [...new Set(solutionIds)])

    if (error) {
        console.error('Error fetching suggested solutions:', error)
        errorMessage.value = error.message
        return
    }

    suggestedResults.value = (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        suggested: true,
        suggested_part_id: row.suggested_part_id,
    }))
}

const handleInput = () => {
    errorMessage.value = null
    dataInSearchQuery.value = null
    emit('solclear')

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
            const choices: solutionChoice[] = (data ?? []).map((row) => ({
                id: row.id,
                name: row.name,
                suggested: false,
                suggested_part_id: row.suggested_part_id
            }))
            results.value = choices
            isOpen.value = true
        }
    }, 300)
}

const selectChoice = (solution: solutionChoice) => {
    searchQuery.value = solution.name
    dataInSearchQuery.value = solution
    emit('soldata', solution)
    isOpen.value = false
}

const handleFocus = () => {
    if (combinedResults.value.length > 0) {
        isOpen.value = true
    }
}


const clearField = () => {
    dataInSearchQuery.value = null
    searchQuery.value = ""
    results.value = []
    suggestedResults.value = []
    isOpen.value = false
}

const submitForm = async (): Promise<Createdsolutions | null> => {
    errorMessage.value = null
    successMessage.value = null

    // 1. กรณีเลือกข้อมูลเดิมจากฐานข้อมูลไว้แล้ว -> คืน plain object ที่มี { id, name }
    if (dataInSearchQuery.value) {
        const existing: Createdsolutions = { ...dataInSearchQuery.value }
        emit('soldata', existing)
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
        suggested: false,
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

defineExpose({ clearField, submitForm, changeTo, addSuggest })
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

        <div ref="wrapperRef" class="autocomplete-wrapper relative flex-1 min-w-0">
            <input type="text" v-model="searchQuery" @input="handleInput" @focus="handleFocus"
                placeholder="พิมพ์การแก้ปัญหาของรถยนต์"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

            <ul v-if="isOpen && combinedResults.length > 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                <li v-for="solute in combinedResults" :key="solute.id" @click="selectChoice(solute)"
                    class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                    <div class="flex items-center gap-1.5 font-semibold text-gray-800">
                        <span>{{ solute.name }}</span>
                        <svg v-if="solute.suggested" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                            fill="currentColor" class="w-4 h-4 text-amber-400 shrink-0" aria-label="แนะนำ">
                            <path fill-rule="evenodd"
                                d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                                clip-rule="evenodd" />
                        </svg>
                    </div>
                </li>
            </ul>

            <div v-if="isOpen && searchQuery.trim() && combinedResults.length === 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-md p-3 text-center text-gray-400 z-20 text-sm">
                ไม่พบการแก้ปัญหาในระบบ
            </div>
        </div>
    </form>
    <!--<div class="autocomplete-wrapper relative flex-1 min-w-0">
        <div>{{ results.symptoms }}</div>
        <div>{{ results.solutions }}</div>
        <div>{{ results.solutions }}</div>
    </div>-->

</template>