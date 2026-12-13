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

interface CauseChoice {
    id: number
    name: string
    suggested: boolean
}

const dataInSearchQuery = ref<CauseChoice | null>(null)

const results = ref<CauseChoice[]>([])
const suggestedResults = ref<CauseChoice[]>([])

const combinedResults = computed<CauseChoice[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()

    // กรองรายการ suggested ตามคำที่พิมพ์อยู่ (ถ้ามี)
    const filteredSuggested = query
        ? suggestedResults.value.filter((item) =>
            item.name.toLowerCase().includes(query)
        )
        : suggestedResults.value

    const suggestedIds = new Set(filteredSuggested.map((item) => item.id))

    // รวมกับ results จากการค้นหา โดยไม่ให้ id ซ้ำกับรายการแนะนำ
    const uniqueSearchResults = results.value.filter(
        (item) => !suggestedIds.has(item.id)
    )

    return [...filteredSuggested, ...uniqueSearchResults]
})

const addSuggest = async (causeIds: number[]) => {
    errorMessage.value = null

    if (!causeIds || causeIds.length === 0) {
        suggestedResults.value = []
        return
    }

    // ตัด id ที่ซ้ำกันก่อน query
    const uniqueIds = [...new Set(causeIds)]

    const { data, error } = await supabase
        .from('causes')
        .select('id, name')
        .in('id', uniqueIds)

    if (error) {
        console.error('Error fetching suggested causes:', error)
        errorMessage.value = error.message
        return
    }

    suggestedResults.value = (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        suggested: true,
    }))
}

const isOpen = ref(false)

let searchTimeout: ReturnType<typeof setTimeout> | null = null

export interface CausesFormData {
    name: string
    suggested: boolean
}

export interface CreatedCauses extends CausesFormData {
    id: number
}

const emit = defineEmits<{ //เมื่อมีการกระทำในcomponentลูก ลูกจะส่งข้อมูลออกไป
    (e: 'caudata', caudata: CreatedCauses): void
    (e: 'cauclear'): void
}>()

const handleInput = () => {
    errorMessage.value = null
    dataInSearchQuery.value = null
    emit('cauclear')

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
            .from('causes')
            .select('id, name')
            .ilike('name', `%${searchQuery.value.trim()}%`)
            .limit(5)

        if (error) {
            console.error(`Error searching causes:`, error)
            errorMessage.value = error.message
            return
        }

        if (data) {
            const choices: CauseChoice[] = (data ?? []).map((row) => ({
                id: row.id,
                name: row.name,
                suggested: false,
            }))
            results.value = choices
            isOpen.value = true
        }
    }, 300)
}

const selectChoice = (cause: CauseChoice) => {
    searchQuery.value = cause.name
    dataInSearchQuery.value = cause
    emit('caudata', cause)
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

const submitForm = async (): Promise<CreatedCauses | null> => {
    errorMessage.value = null
    successMessage.value = null

    // 1. กรณีเลือกข้อมูลเดิมจากฐานข้อมูลไว้แล้ว -> คืน plain object ที่มี { id, name }
    if (dataInSearchQuery.value) {
        const existing: CreatedCauses = { ...dataInSearchQuery.value }
        emit('caudata', existing)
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
        .from('causes')
        .insert({ name: trimmedName })
        .select('id, name')
        .single()
    isProcessing.value = false

    if (error || !data) {
        console.error('Error inserting cause:', error)
        errorMessage.value = error?.message ?? 'ไม่สามารถบันทึกข้อมูลอาการเสียได้'
        return null
    }

    const created: CreatedCauses = {
        id: data.id,
        name: data.name,
        suggested: false
    }

    successMessage.value = 'บันทึกข้อมูลอาการเสียเรียบร้อยแล้ว'
    emit('caudata', created)
    clearField()

    return created
}

const changeTo = (data: CreatedCauses) => {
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
                placeholder="พิมพ์สาเหตุการเสียของรถยนต์"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

            <ul v-if="isOpen && combinedResults.length > 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                <li v-for="cau in combinedResults" :key="cau.id" @click="selectChoice(cau)"
                    class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                    <div class="flex items-center gap-1.5 font-semibold text-gray-800">
                        <span>{{ cau.name }}</span>
                        <svg v-if="cau.suggested" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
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
                ไม่พบที่มาของอาการเสียในระบบ
            </div>
        </div>
    </form>
    <!--<div class="autocomplete-wrapper relative flex-1 min-w-0">
        <div>{{ results.symptoms }}</div>
        <div>{{ results.causes }}</div>
        <div>{{ results.solutions }}</div>
    </div>-->

</template>