<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { supabase } from "../supabaseClient"
import IconCommunity from '@/components/icons/IconCommunity.vue';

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

//const temp = ref<CreatedSymtoms | null>(null)

const searchQuery = ref('')

interface SymptomChoice {
    id: number
    name: string
    suggested: boolean
}

const dataInSearchQuery = ref<SymptomChoice | null>(null)

const results = ref<SymptomChoice[]>([])
const suggestedResults = ref<SymptomChoice[]>([])

const combinedResults = computed<SymptomChoice[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const filteredSuggested = query
        ? suggestedResults.value.filter((item) => item.name.toLowerCase().includes(query))
        : suggestedResults.value
    const suggestedIds = new Set(filteredSuggested.map((item) => item.id))
    const uniqueSearchResults = results.value.filter((item) => !suggestedIds.has(item.id))
    return [...filteredSuggested, ...uniqueSearchResults]
})

const isOpen = ref(false)

let searchTimeout: ReturnType<typeof setTimeout> | null = null

export interface SymtomsFormData {
    name: string
    suggested: boolean
}

export interface CreatedSymtoms extends SymtomsFormData {
    id: number
}

const emit = defineEmits<{ //เมื่อมีการกระทำในcomponentลูก ลูกจะส่งข้อมูลออกไป
    (e: 'symdata', symdata: CreatedSymtoms): void
    (e: 'symclear'): void
}>()

const addSuggest = async (symptomIds: number[]) => {
    errorMessage.value = null

    if (!symptomIds || symptomIds.length === 0) {
        suggestedResults.value = []
        return
    }

    const { data, error } = await supabase
        .from('symptoms')
        .select('id, name')
        .in('id', [...new Set(symptomIds)])

    if (error) {
        console.error('Error fetching suggested symptoms:', error)
        errorMessage.value = error.message
        return
    }

    suggestedResults.value = (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        suggested: true,
    }))
}

const handleInput = () => {
    errorMessage.value = null
    dataInSearchQuery.value = null
    emit('symclear')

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
            .from('symptoms')
            .select('id, name')
            .ilike('name', `%${searchQuery.value.trim()}%`)
            .limit(5)

        if (error) {
            console.error(`Error searching symptoms:`, error)
            errorMessage.value = error.message
            return
        }

        if (data) {
            const choices: SymptomChoice[] = (data ?? []).map((row) => ({
                id: row.id,
                name: row.name,
                suggested: false,
            }))
            results.value = choices
            isOpen.value = true
        }
    }, 300)
}

const selectChoice = (symptom: SymptomChoice) => {
    searchQuery.value = symptom.name
    dataInSearchQuery.value = symptom
    emit('symdata', symptom)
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

const submitForm = async (): Promise<CreatedSymtoms | null> => {
    errorMessage.value = null
    successMessage.value = null

    // 1. กรณีเลือกข้อมูลเดิมจากฐานข้อมูลไว้แล้ว -> คืน plain object ที่มี { id, name }
    if (dataInSearchQuery.value) {
        const existing: CreatedSymtoms = { ...dataInSearchQuery.value }
        emit('symdata', existing)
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
        .from('symptoms')
        .insert({ name: trimmedName })
        .select('id, name')
        .single()
    isProcessing.value = false

    if (error || !data) {
        console.error('Error inserting symptom:', error)
        errorMessage.value = error?.message ?? 'ไม่สามารถบันทึกข้อมูลอาการเสียได้'
        return null
    }

    const created: CreatedSymtoms = {
        id: data.id,
        name: data.name,
        suggested: false
    }

    successMessage.value = 'บันทึกข้อมูลอาการเสียเรียบร้อยแล้ว'

    clearField()

    return created

}

const changeTo = (data: CreatedSymtoms) => {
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

        <div ref="wrapperRef" class="autocomplete-wrapper relative flex-1 min-w-0">
            <input type="text" v-model="searchQuery" @input="handleInput" @focus="handleFocus"
                placeholder="พิมพ์อาการเสียรถยนต์"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

            <ul v-if="isOpen && combinedResults.length > 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                <li v-for="sym in combinedResults" :key="sym.id" @click="selectChoice(sym)"
                    class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 font-semibold text-gray-800">
                        <span>{{ sym.name }}</span>
                        <svg v-if="sym.suggested" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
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
                ไม่พบอาการเสียในระบบ <button type="button" @click="isOpen = false"
                    class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                    กดเพื่อปิด
                </button>
            </div>
        </div>
    </form>
</template>