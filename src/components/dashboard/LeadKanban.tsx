import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Calendar, ArrowRight, MessageSquare } from 'lucide-react';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyTitle: string;
  stage: 'New Inquiry' | 'Site Tour Scheduled' | 'Offer Received' | 'In Negotiation' | 'Closed';
  date: string;
}

const STAGES: Lead['stage'][] = [
  'New Inquiry',
  'Site Tour Scheduled',
  'Offer Received',
  'In Negotiation',
  'Closed',
];

const INITIAL_LEADS: Lead[] = [
  {
    id: 'l1',
    name: 'Jean Paul Habimana',
    phone: '+250 788 123 456',
    email: 'jp.habimana@gmail.com',
    propertyTitle: 'Prime Residential Plot 1,200 m² Gasabo',
    stage: 'New Inquiry',
    date: 'Today, 10:30 AM',
  },
  {
    id: 'l2',
    name: 'Marie Claire Uwineza',
    phone: '+250 783 987 654',
    email: 'm.uwineza@yahoo.com',
    propertyTitle: 'Commercial Land Rebero Hillside',
    stage: 'Site Tour Scheduled',
    date: 'Tomorrow, 2:00 PM',
  },
  {
    id: 'l3',
    name: 'David Mugisha',
    phone: '+250 785 555 121',
    email: 'dmugisha@tech.rw',
    propertyTitle: 'Agricultural Plot 2.5 Hectares Bugesera',
    stage: 'Offer Received',
    date: 'Yesterday',
  },
  {
    id: 'l4',
    name: 'Grace Mukamana',
    phone: '+250 788 444 888',
    email: 'grace@kigalirealty.rw',
    propertyTitle: 'Prime Residential Plot 1,200 m² Gasabo',
    stage: 'Closed',
    date: '3 days ago',
  },
];

interface LeadKanbanProps {
  onOpenChatModal?: (name: string) => void;
}

export const LeadKanban: React.FC<LeadKanbanProps> = ({ onOpenChatModal }) => {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);

  const moveStage = (id: string, currentStage: Lead['stage']) => {
    const currentIndex = STAGES.indexOf(currentStage);
    if (currentIndex < STAGES.length - 1) {
      const nextStage = STAGES[currentIndex + 1];
      setLeads(leads.map((l) => (l.id === id ? { ...l, stage: nextStage } : l)));
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            Lead CRM Pipeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track prospective buyer inquiries by negotiation stage
          </p>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 overflow-x-auto pb-2 custom-scrollbar">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.stage === stage);

          return (
            <div
              key={stage}
              className="bg-slate-100/60 dark:bg-slate-900/40 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800/80 flex flex-col min-h-[280px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/60 dark:border-slate-800/80 mb-2.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  {stage}
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold tabular-nums border border-slate-200/80 dark:border-slate-700/80">
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-2.5 flex-1">
                {stageLeads.map((lead) => (
                  <motion.div
                    key={lead.id}
                    layout
                    className="p-3 rounded-xl bg-white dark:bg-[#111A29] border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-2"
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
                        {lead.name}
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {lead.propertyTitle}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                      <div className="flex items-center gap-1.5 tabular-nums">
                        <Phone size={11} className="text-slate-400 shrink-0" />
                        <span className="truncate">{lead.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 tabular-nums">
                        <Calendar size={11} className="text-slate-400 shrink-0" />
                        <span className="truncate">{lead.date}</span>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenChatModal?.(lead.name)}
                        className="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare size={12} /> Chat
                      </button>

                      {stage !== 'Closed' && (
                        <button
                          type="button"
                          onClick={() => moveStage(lead.id, lead.stage)}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/50 hover:bg-teal-100/60 flex items-center gap-0.5 cursor-pointer transition-colors"
                        >
                          Next <ArrowRight size={10} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeadKanban;
