'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

interface SeoScoreProps {
    content: string
    title: string
    keyword?: string // Targeted keyword
}

export function SeoScore({ content, title, keyword }: SeoScoreProps) {

    const { score, checks } = useMemo(() => {
        // Naive SEO Analysis
        let points = 0
        const checksList = []

        // 1. Title Length
        const titleLength = title.length
        if (titleLength >= 30 && titleLength <= 60) {
            points += 20
            checksList.push({ label: 'Title length optimal (30-60 chars)', pass: true })
        } else {
            checksList.push({ label: 'Title length poor', pass: false })
        }

        // 2. Content Length
        const wordCount = content.split(/\s+/).length
        if (wordCount > 300) {
            points += 20
            checksList.push({ label: 'Content length good (>300 words)', pass: true })
        } else {
            checksList.push({ label: 'Content too short', pass: false })
        }

        // 3. Keyword in Title
        if (keyword && title.toLowerCase().includes(keyword.toLowerCase())) {
            points += 30
            checksList.push({ label: 'Keyword in title', pass: true })
        } else if (keyword) {
             checksList.push({ label: 'Keyword missing from title', pass: false })
        }

        // 4. Keyword Density (Simple)
        if (keyword) {
             const regex = new RegExp(keyword, 'gi')
             const matches = (content.match(regex) || []).length
             const density = (matches / wordCount) * 100
             if (density >= 0.5 && density <= 2.5) {
                points += 30
                checksList.push({ label: 'Keyword density good (0.5-2.5%)', pass: true })
             } else {
                checksList.push({ label: `Keyword density ${density < 0.5 ? 'low' : 'high'}`, pass: false })
             }
        } 

        return { score: points, checks: checksList }

    }, [content, title, keyword])

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">SEO Score</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span>{score}/100</span>
                            <span className={score >= 80 ? 'text-green-500' : 'text-yellow-500'}>
                                {score >= 80 ? 'Excellent' : 'Needs Improvement'}
                            </span>
                        </div>
                        <Progress value={score} className="h-2" />
                    </div>
                    <div className="space-y-1">
                        {checks.map((check, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                                <span className={check.pass ? 'text-green-500' : 'text-red-500'}>
                                    {check.pass ? '✓' : '✕'}
                                </span>
                                <span className="text-muted-foreground">{check.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
