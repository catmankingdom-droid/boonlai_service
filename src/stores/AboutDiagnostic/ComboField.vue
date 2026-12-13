<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from "../supabaseClient"

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)



interface diagnosticCombo {
    id: number
    symptom_id: number
    cause_id: number
    solution_id: number
    usage_count: number
}

interface comboInput {
    symptom_id: number | null
    cause_id: number | null
    solution_id: number | null
}

const fetchMatchingCombos = async (filter: comboInput): Promise<diagnosticCombo[]> => {
    let query = supabase
        .from('diagnostic_combos')
        .select('id, symptom_id, cause_id, solution_id, usage_count')

    if (filter.symptom_id != null) {
        query = query.eq('symptom_id', filter.symptom_id)
    }
    if (filter.cause_id != null) {
        query = query.eq('cause_id', filter.cause_id)
    }
    if (filter.solution_id != null) {
        query = query.eq('solution_id', filter.solution_id)
    }

    const { data, error } = await query
        .order('usage_count', { ascending: false })
        .limit(5)
    if (error || !data) {
        console.error('Error fetching diagnostic combos:', error)
        errorMessage.value = error?.message ?? 'ไม่สามารถค้นหารายการ combo ได้'
        return []
    }
    return data
}

const recordCombos = async (combos: Array<{
    symptoms: { id: number } | null
    causes: { id: number } | null
    solutions: { id: number } | null
}>) => {
    errorMessage.value = null
    successMessage.value = null

    if (combos.length === 0) return true

    isProcessing.value = true
    try {
        for (const combo of combos) {
            const symptomId = combo.symptoms?.id ?? null
            const causeId = combo.causes?.id ?? null
            const solutionId = combo.solutions?.id ?? null
            if (symptomId == null || causeId == null || solutionId == null) continue

            let query = supabase
                .from('diagnostic_combos')
                .select('id, usage_count')
                .eq('symptom_id', symptomId)
                .eq('cause_id', causeId)
                .eq('solution_id', solutionId)
                .limit(1)

            const { data, error } = await query
            if (error) {
                console.error('Error checking diagnostic combo:', error)
                errorMessage.value = error.message
                return false
            }

            if (data && data.length > 0) {
                const existing = data[0]
                if (!existing) {
                    return false
                }

                const { error: updateError } = await supabase
                    .from('diagnostic_combos')
                    .update({ usage_count: (existing.usage_count ?? 0) + 1 })
                    .eq('id', existing.id)

                if (updateError) {
                    console.error('Error updating diagnostic combo:', updateError)
                    errorMessage.value = updateError.message
                    return false
                }
            } else {
                const { error: insertError } = await supabase
                    .from('diagnostic_combos')
                    .insert({
                        symptom_id: symptomId,
                        cause_id: causeId,
                        solution_id: solutionId,
                        usage_count: 1,
                    })

                if (insertError) {
                    console.error('Error inserting diagnostic combo:', insertError)
                    errorMessage.value = insertError.message
                    return false
                }
            }
        }

        successMessage.value = 'บันทึกข้อมูล combo เรียบร้อยแล้ว'
        return true
    } finally {
        isProcessing.value = false
    }
}
/* 
const handleInput = (sample: comboInput) => {
    errorMessage.value = null
    dataInSearchQuery.value = null

    if (searchTimeout) {
        clearTimeout(searchTimeout)
    }

    searchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('diagnostic_combos')
            .select('id, symptom_id, cause_id, solution_id,usage_count')
            //.ilike('name', `%${searchQuery.value.trim()}%`)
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

ต้องนั่งแก้เยอะ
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
    //emit('created', created)
    clearField()

    return created
}
*/
defineExpose({ fetchMatchingCombos, recordCombos })
</script>

<template>

    <div v-if="isProcessing" class="text-sm text-blue-600 font-medium">
        กำลังจัดการcombo...
    </div>
    <div v-if="errorMessage" class="text-sm text-red-600 font-medium">
        combo{{ errorMessage }}
    </div>
    <div v-if="successMessage" class="text-sm text-green-600 font-medium">
        combo{{ successMessage }}
    </div>
</template>