'use client'

import { useState, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Upload, Send, ChevronRight, Check, AlertCircle, Mail, TrendingUp, Users, Zap } from 'lucide-react'

// Type Definitions
interface Lead {
  id: string
  email: string
  company: string
  firstName?: string
  lastName?: string
  title?: string
  [key: string]: any
}

interface EnrichedLead {
  original_lead: Lead
  enriched_data: {
    company_industry?: string
    company_size?: string
    funding?: string
    recent_news?: string[]
    verified_contact?: boolean
    [key: string]: any
  }
  enrichment_confidence: 'High' | 'Medium' | 'Low'
}

interface EmailDraft {
  lead_id: string
  original_lead: Lead
  email_draft: {
    subject: string
    body: string
    variables?: Record<string, string>
  }
  personalization_score: number
}

interface CampaignState {
  id: string
  name: string
  status: 'input' | 'enriching' | 'review' | 'approved' | 'sending' | 'completed'
  leads: Lead[]
  enrichedLeads?: EnrichedLead[]
  emailDrafts?: EmailDraft[]
  selectedLeads: Set<string>
  deliveryResults?: any
}

// Component: Campaign Dashboard
function CampaignDashboard({ campaigns, onNewCampaign }: { campaigns: CampaignState[], onNewCampaign: (name: string) => void }) {
  const [campaignName, setCampaignName] = useState('')

  const totalLeads = campaigns.reduce((sum, c) => sum + c.leads.length, 0)
  const totalEnriched = campaigns.reduce((sum, c) => sum + (c.enrichedLeads?.length || 0), 0)
  const completedCampaigns = campaigns.filter(c => c.status === 'completed').length

  const handleCreate = () => {
    if (campaignName.trim()) {
      onNewCampaign(campaignName)
      setCampaignName('')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lead Campaign Manager</h1>
          <p className="text-gray-600 mt-1">Enrich leads and send personalized emails at scale</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Campaign</DialogTitle>
              <DialogDescription>Start a new lead enrichment and email campaign</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Campaign Name</label>
                <Input
                  placeholder="e.g., Q1 2024 Enterprise Outreach"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 text-white flex-1">Create Campaign</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">{totalLeads}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Enriched</p>
                <p className="text-2xl font-bold text-green-600">{totalEnriched}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Campaigns</p>
                <p className="text-2xl font-bold text-gray-900">{campaigns.filter(c => c.status !== 'completed').length}</p>
              </div>
              <Zap className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedCampaigns}</p>
              </div>
              <Check className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No campaigns yet. Create one to get started.</p>
          ) : (
            <div className="space-y-4">
              {campaigns.map(campaign => (
                <div key={campaign.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{campaign.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{campaign.leads.length} leads • Status: <span className="font-medium capitalize">{campaign.status}</span></p>
                    </div>
                    <Badge variant={campaign.status === 'completed' ? 'default' : 'outline'} className={
                      campaign.status === 'completed' ? 'bg-green-600' : ''
                    }>
                      {campaign.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Component: Lead Input
function LeadInputView({ campaign, onLeadsAdded }: { campaign: CampaignState, onLeadsAdded: (leads: Lead[]) => void }) {
  const [inputMode, setInputMode] = useState<'manual' | 'csv'>('manual')
  const [csvText, setCsvText] = useState('')
  const [manualLead, setManualLead] = useState({ email: '', company: '', firstName: '', lastName: '', title: '' })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleManualAdd = () => {
    if (manualLead.email && manualLead.company) {
      const newLead: Lead = {
        id: `lead_${Date.now()}`,
        ...manualLead
      }
      onLeadsAdded([newLead])
      setManualLead({ email: '', company: '', firstName: '', lastName: '', title: '' })
    }
  }

  const handleCSVUpload = () => {
    const lines = csvText.trim().split('\n')
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    const leads: Lead[] = []

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue
      const values = lines[i].split(',').map(v => v.trim())
      const lead: Lead = { id: `lead_${Date.now()}_${i}` }

      headers.forEach((header, idx) => {
        lead[header] = values[idx] || ''
      })

      if (lead.email && lead.company) {
        leads.push(lead)
      }
    }

    if (leads.length > 0) {
      onLeadsAdded(leads)
      setCsvText('')
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setCsvText(event.target?.result as string)
      }
      reader.readAsText(file)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Leads</h2>
        <p className="text-gray-600">Enter leads manually or import from CSV</p>
      </div>

      <Tabs value={inputMode} onValueChange={(v) => setInputMode(v as 'manual' | 'csv')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual">Manual Entry</TabsTrigger>
          <TabsTrigger value="csv">CSV Import</TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Email *</label>
                <Input
                  type="email"
                  placeholder="john@company.com"
                  value={manualLead.email}
                  onChange={(e) => setManualLead({...manualLead, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Company *</label>
                <Input
                  placeholder="TechCorp Inc"
                  value={manualLead.company}
                  onChange={(e) => setManualLead({...manualLead, company: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">First Name</label>
                  <Input
                    placeholder="John"
                    value={manualLead.firstName}
                    onChange={(e) => setManualLead({...manualLead, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">Last Name</label>
                  <Input
                    placeholder="Doe"
                    value={manualLead.lastName}
                    onChange={(e) => setManualLead({...manualLead, lastName: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Job Title</label>
                <Input
                  placeholder="VP of Engineering"
                  value={manualLead.title}
                  onChange={(e) => setManualLead({...manualLead, title: e.target.value})}
                />
              </div>
              <Button onClick={handleManualAdd} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                Add Lead
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="csv" className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Upload CSV or Paste Data</label>
                <Textarea
                  placeholder="email,company,firstName,lastName,title&#10;john@company.com,TechCorp,John,Doe,VP Engineering&#10;jane@startup.io,StartupXYZ,Jane,Smith,CTO"
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="font-mono text-sm"
                  rows={8}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="flex-1"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Choose File
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button onClick={handleCSVUpload} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                  Import Leads
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {campaign.leads.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Leads Added ({campaign.leads.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {campaign.leads.map(lead => (
                  <div key={lead.id} className="text-sm p-2 border border-gray-200 rounded">
                    <p className="font-medium text-gray-900">{lead.firstName} {lead.lastName} - {lead.company}</p>
                    <p className="text-gray-600">{lead.email}</p>
                    {lead.title && <p className="text-gray-500">{lead.title}</p>}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Component: Processing View
function ProcessingView({ campaign, onProcessingComplete }: { campaign: CampaignState, onProcessingComplete: (enriched: EnrichedLead[], drafts: EmailDraft[]) => void }) {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Starting enrichment process...')

  const startProcessing = useCallback(async () => {
    try {
      setStatus('Enriching leads with company data...')
      setProgress(30)

      const enrichResponse = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Enrich these leads with company and contact information: ${JSON.stringify(campaign.leads)}`,
          agent_id: '6902a46ae26dd0e03684e318'
        })
      })
      const enrichData = await enrichResponse.json()
      const enrichedLeads = enrichData.response?.result?.enriched_leads || []

      setStatus('Generating personalized email drafts...')
      setProgress(70)

      const emailResponse = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate personalized email drafts for these enriched leads: ${JSON.stringify(enrichedLeads)}`,
          agent_id: '6902a481cb70cd01d3078368'
        })
      })
      const emailData = await emailResponse.json()
      const emailDrafts = emailData.response?.result?.email_drafts || []

      setStatus('Compiling campaign data...')
      setProgress(90)

      setStatus('Ready for review')
      setProgress(100)

      setTimeout(() => {
        onProcessingComplete(enrichedLeads, emailDrafts)
      }, 500)
    } catch (error) {
      console.error('Processing error:', error)
      setStatus('Error during processing. Please try again.')
    }
  }, [campaign.leads, onProcessingComplete])

  const hasRun = useRef(false)
  if (!hasRun.current) {
    hasRun.current = true
    startProcessing()
  }

  return (
    <div className="space-y-6 py-12">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Processing Campaign</h2>
        <p className="text-gray-600 mb-6">{status}</p>
        <Progress value={progress} className="mb-4" />
        <p className="text-sm text-gray-500">{progress}%</p>
      </div>

      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-gray-900">Leads imported: {campaign.leads.length}</span>
            </div>
            <div className={`flex items-center gap-2 ${progress >= 30 ? 'text-gray-900' : 'text-gray-400'}`}>
              <Zap className="w-4 h-4" />
              <span>Lead enrichment in progress</span>
            </div>
            <div className={`flex items-center gap-2 ${progress >= 70 ? 'text-gray-900' : 'text-gray-400'}`}>
              <Mail className="w-4 h-4" />
              <span>Email personalization in progress</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Component: Review View
function ReviewView({ campaign, onApprove }: { campaign: CampaignState, onApprove: (selectedLeadIds: string[]) => void }) {
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState<'enrichment' | 'emails'>('enrichment')

  const toggleLead = (leadId: string) => {
    const newSelected = new Set(selectedLeads)
    if (newSelected.has(leadId)) {
      newSelected.delete(leadId)
    } else {
      newSelected.add(leadId)
    }
    setSelectedLeads(newSelected)
  }

  const toggleAll = () => {
    if (selectedLeads.size === campaign.enrichedLeads?.length) {
      setSelectedLeads(new Set())
    } else {
      const allIds = new Set(campaign.enrichedLeads?.map(l => l.original_lead.id) || [])
      setSelectedLeads(allIds)
    }
  }

  const handleApprove = () => {
    onApprove(Array.from(selectedLeads))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Review Campaign</h2>
          <p className="text-gray-600 mt-1">{campaign.enrichedLeads?.length || 0} leads enriched and personalized</p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700 text-white" disabled={selectedLeads.size === 0}>
              <Send className="w-4 h-4 mr-2" />
              Approve & Send ({selectedLeads.size})
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Send</AlertDialogTitle>
              <AlertDialogDescription>
                Send personalized emails to {selectedLeads.size} selected leads?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex gap-2">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleApprove}
                className="bg-green-600 hover:bg-green-700"
              >
                Send Emails
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'enrichment' | 'emails')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="enrichment">Enriched Leads</TabsTrigger>
          <TabsTrigger value="emails">Email Drafts</TabsTrigger>
        </TabsList>

        <TabsContent value="enrichment" className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Checkbox
              checked={selectedLeads.size === campaign.enrichedLeads?.length}
              onCheckedChange={toggleAll}
            />
            <span className="text-sm font-medium text-gray-900">Select All</span>
          </div>

          <div className="space-y-4">
            {campaign.enrichedLeads?.map(enriched => (
              <Card key={enriched.original_lead.id} className="hover:border-blue-300 transition">
                <CardContent className="pt-6">
                  <div className="flex gap-4">
                    <Checkbox
                      checked={selectedLeads.has(enriched.original_lead.id)}
                      onCheckedChange={() => toggleLead(enriched.original_lead.id)}
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {enriched.original_lead.firstName} {enriched.original_lead.lastName}
                          </h3>
                          <p className="text-sm text-gray-600">{enriched.original_lead.email}</p>
                        </div>
                        <Badge className={
                          enriched.enrichment_confidence === 'High' ? 'bg-green-100 text-green-800' :
                          enriched.enrichment_confidence === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }>
                          {enriched.enrichment_confidence} Confidence
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Company</p>
                          <p className="font-medium text-gray-900">{enriched.original_lead.company}</p>
                        </div>
                        {enriched.enriched_data.company_industry && (
                          <div>
                            <p className="text-gray-500">Industry</p>
                            <p className="font-medium text-gray-900">{enriched.enriched_data.company_industry}</p>
                          </div>
                        )}
                        {enriched.enriched_data.company_size && (
                          <div>
                            <p className="text-gray-500">Company Size</p>
                            <p className="font-medium text-gray-900">{enriched.enriched_data.company_size}</p>
                          </div>
                        )}
                        {enriched.enriched_data.funding && (
                          <div>
                            <p className="text-gray-500">Funding</p>
                            <p className="font-medium text-gray-900">{enriched.enriched_data.funding}</p>
                          </div>
                        )}
                      </div>

                      {enriched.enriched_data.recent_news && enriched.enriched_data.recent_news.length > 0 && (
                        <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                          <p className="text-xs font-semibold text-blue-900 mb-2">Recent News</p>
                          {enriched.enriched_data.recent_news.slice(0, 2).map((news, idx) => (
                            <p key={idx} className="text-xs text-blue-800">{news}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="emails" className="space-y-4">
          <div className="space-y-4">
            {campaign.emailDrafts?.map(draft => (
              <Card key={draft.lead_id} className="overflow-hidden">
                <CardContent className="pt-6">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {draft.original_lead.firstName} {draft.original_lead.lastName}
                      </h3>
                      <Badge className="bg-blue-100 text-blue-800">
                        Score: {(draft.personalization_score * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{draft.original_lead.email}</p>
                  </div>

                  <div className="bg-gray-50 rounded border border-gray-200 p-4 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">SUBJECT</label>
                      <p className="text-gray-900">{draft.email_draft.subject}</p>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <label className="block text-xs font-semibold text-gray-600 mb-2">BODY</label>
                      <div className="text-sm text-gray-900 whitespace-pre-wrap max-h-48 overflow-y-auto">
                        {draft.email_draft.body}
                      </div>
                    </div>

                    {draft.email_draft.variables && Object.keys(draft.email_draft.variables).length > 0 && (
                      <div className="border-t border-gray-200 pt-4">
                        <label className="block text-xs font-semibold text-gray-600 mb-2">VARIABLES</label>
                        <div className="space-y-1">
                          {Object.entries(draft.email_draft.variables).map(([key, value]) => (
                            <p key={key} className="text-xs">
                              <span className="text-gray-600">{key}:</span>
                              <span className="ml-2 text-gray-900 font-mono">{value}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Component: Delivery Status
function DeliveryView({ campaign }: { campaign: CampaignState }) {
  const deliverySummary = campaign.deliveryResults?.result?.delivery_summary
  const deliveryDetails = campaign.deliveryResults?.result?.delivery_details || []
  const failedSends = campaign.deliveryResults?.result?.failed_sends || []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Delivery Summary</h2>
        <p className="text-gray-600 mt-1">{campaign.name}</p>
      </div>

      {deliverySummary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm mb-1">Total Processed</p>
              <p className="text-3xl font-bold text-gray-900">{deliverySummary.total_emails_processed}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm mb-1">Successfully Sent</p>
              <p className="text-3xl font-bold text-green-600">{deliverySummary.successfully_sent}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm mb-1">Delivery Rate</p>
              <p className="text-3xl font-bold text-blue-600">{deliverySummary.delivery_rate}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {deliveryDetails.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Delivery Details</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {deliveryDetails.map((detail: any, idx: number) => (
                  <div key={idx} className="border border-gray-200 rounded p-3 text-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{detail.recipient_email}</span>
                      <Badge className="bg-green-100 text-green-800">
                        {detail.delivery_status}
                      </Badge>
                    </div>
                    <p className="text-gray-600">Message ID: {detail.gmail_message_id}</p>
                    <p className="text-gray-500 text-xs mt-1">{new Date(detail.delivery_timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {failedSends.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Failed Sends ({failedSends.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {failedSends.map((failed: any, idx: number) => (
                <div key={idx} className="text-sm">
                  <p className="font-medium text-gray-900">{failed.recipient_email}</p>
                  <p className="text-red-700">{failed.failure_reason}</p>
                  {failed.retry_count && <p className="text-gray-600 text-xs mt-1">Retries: {failed.retry_count}</p>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Main App Component
export default function HomePage() {
  const [campaigns, setCampaigns] = useState<CampaignState[]>([])
  const [currentCampaignId, setCurrentCampaignId] = useState<string | null>(null)
  const [view, setView] = useState<'dashboard' | 'input' | 'processing' | 'review' | 'delivery'>('dashboard')

  const currentCampaign = campaigns.find(c => c.id === currentCampaignId)

  const handleNewCampaign = (campaignName: string) => {
    const newCampaign: CampaignState = {
      id: `campaign_${Date.now()}`,
      name: campaignName,
      status: 'input',
      leads: [],
      selectedLeads: new Set(),
      enrichedLeads: [],
      emailDrafts: []
    }
    setCampaigns([...campaigns, newCampaign])
    setCurrentCampaignId(newCampaign.id)
    setView('input')
  }

  const handleLeadsAdded = (newLeads: Lead[]) => {
    if (!currentCampaign) return
    const updated = { ...currentCampaign, leads: [...currentCampaign.leads, ...newLeads] }
    setCampaigns(campaigns.map(c => c.id === currentCampaignId ? updated : c))
  }

  const handleStartEnrichment = () => {
    if (!currentCampaign) return
    const updated = { ...currentCampaign, status: 'enriching' as const }
    setCampaigns(campaigns.map(c => c.id === currentCampaignId ? updated : c))
    setView('processing')
  }

  const handleProcessingComplete = (enriched: EnrichedLead[], drafts: EmailDraft[]) => {
    if (!currentCampaign) return
    const updated = {
      ...currentCampaign,
      status: 'review' as const,
      enrichedLeads: enriched,
      emailDrafts: drafts
    }
    setCampaigns(campaigns.map(c => c.id === currentCampaignId ? updated : c))
    setView('review')
  }

  const handleApproveAndSend = async (selectedLeadIds: string[]) => {
    if (!currentCampaign) return

    const updated = { ...currentCampaign, status: 'sending' as const }
    setCampaigns(campaigns.map(c => c.id === currentCampaignId ? updated : c))
    setView('delivery')

    try {
      const draftsToSend = currentCampaign.emailDrafts?.filter(d => selectedLeadIds.includes(d.lead_id)) || []

      const deliveryResponse = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Send these approved emails: ${JSON.stringify(draftsToSend)}`,
          agent_id: '6902a495de7c6b951ae00cbe'
        })
      })

      const deliveryData = await deliveryResponse.json()

      const finalCampaign = {
        ...updated,
        status: 'completed' as const,
        deliveryResults: deliveryData.response || deliveryData
      }

      setCampaigns(campaigns.map(c => c.id === currentCampaignId ? finalCampaign : c))
    } catch (error) {
      console.error('Send error:', error)
      const failedCampaign = { ...updated, status: 'review' as const }
      setCampaigns(campaigns.map(c => c.id === currentCampaignId ? failedCampaign : c))
      setView('review')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">Email Campaign Platform</h1>
            {currentCampaignId && view !== 'dashboard' && (
              <Button
                variant="outline"
                onClick={() => {
                  setCurrentCampaignId(null)
                  setView('dashboard')
                }}
              >
                Back to Dashboard
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'dashboard' && (
          <CampaignDashboard campaigns={campaigns} onNewCampaign={handleNewCampaign} />
        )}

        {view === 'input' && currentCampaign && (
          <div className="space-y-6">
            <LeadInputView campaign={currentCampaign} onLeadsAdded={handleLeadsAdded} />
            {currentCampaign.leads.length > 0 && (
              <Button
                onClick={handleStartEnrichment}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 text-base"
              >
                <Zap className="w-4 h-4 mr-2" />
                Enrich & Generate Emails
              </Button>
            )}
          </div>
        )}

        {view === 'processing' && currentCampaign && (
          <ProcessingView campaign={currentCampaign} onProcessingComplete={handleProcessingComplete} />
        )}

        {view === 'review' && currentCampaign && (
          <ReviewView campaign={currentCampaign} onApprove={handleApproveAndSend} />
        )}

        {view === 'delivery' && currentCampaign && (
          <DeliveryView campaign={currentCampaign} />
        )}
      </main>
    </div>
  )
}
