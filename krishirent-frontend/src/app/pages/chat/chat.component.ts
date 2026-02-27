import { Component, OnInit, signal, computed, inject, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Equipment } from '../../models/equipment.model';

interface ChatMessage {
  id: number;
  text: string;
  sender: 'me' | 'other';
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="chat-page">
      <!-- Header -->
      <div class="chat-header">
        <div class="container-app chat-header-inner">
          <button class="back-btn" (click)="goBack()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back
          </button>
          <div class="chat-header-info">
            <div class="chi-avatar">
              {{ ownerInitial() }}
            </div>
            <div>
              <h2>{{ ownerDisplayName() }}</h2>
              <p>{{ headerSubtitle() }}</p>
            </div>
          </div>
          <div class="chat-header-status">
            <span class="status-dot"></span> Online
          </div>
        </div>
      </div>

      <!-- Centered Chat Body -->
      <div class="chat-body-wrapper">
        <div class="chat-centered">

          <!-- Equipment Info Bar -->
          @if (equipment()) {
            <div class="eq-info-bar">
              <div class="eib-icon" [style.background]="getGradient(equipment()!.type)">
                {{ getTypeIcon(equipment()!.type) }}
              </div>
              <div class="eib-details">
                <span class="eib-name">{{ equipment()!.name }}</span>
                <span class="eib-meta">{{ equipment()!.type }} • {{ equipment()!.location }}, {{ equipment()!.district }} • ₹{{ equipment()!.hourlyRate }}/hr</span>
              </div>
              <a [routerLink]="['/equipment', equipment()!.id]" class="eib-link">View Details →</a>
            </div>
          }

          <!-- Chat Window -->
          <div class="chat-window">
            <!-- Messages -->
            <div class="messages-area" #messagesArea>
              @if (messages().length === 0) {
                <div class="chat-empty">
                  <div class="ce-icon">💬</div>
                  <h3>Start the Conversation</h3>
                  <p>Use the quick questions below or type your own message to chat with {{ ownerDisplayName() }}.</p>
                </div>
              }
              @for (msg of messages(); track msg.id) {
                <div class="message" [class.message-me]="msg.sender === 'me'" [class.message-other]="msg.sender === 'other'">
                  @if (msg.sender === 'other') {
                    <div class="msg-avatar">{{ ownerInitial() }}</div>
                  }
                  <div class="msg-bubble">
                    <p>{{ msg.text }}</p>
                    <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
                  </div>
                </div>
              }
              @if (isTyping()) {
                <div class="message message-other">
                  <div class="msg-avatar">{{ ownerInitial() }}</div>
                  <div class="msg-bubble typing-bubble">
                    <div class="typing-dots">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              }
            </div>

            <!-- Quick Questions -->
            @if (showQuickQuestions()) {
              <div class="quick-questions">
                <div class="qq-label">💡 Quick Questions — tap to send</div>
                <div class="qq-grid">
                  @for (q of quickQuestions(); track q) {
                    <button class="qq-btn" (click)="sendQuickQuestion(q)">{{ q }}</button>
                  }
                </div>
              </div>
            }

            <!-- Input -->
            <div class="chat-input-bar">
              <input type="text" class="chat-input" [(ngModel)]="messageText"
                     placeholder="Type a message..."
                     (keydown.enter)="sendMessage()" />
              <button class="send-btn" (click)="sendMessage()" [disabled]="!messageText.trim()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-page {
      min-height: 100vh;
      background: var(--bg-secondary);
      display: flex;
      flex-direction: column;
    }

    /* ======= HEADER ======= */
    .chat-header {
      background: var(--secondary);
      padding: 14px 0;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .chat-header-inner {
      display: flex;
      align-items: center;
      gap: 20px;
      max-width: 860px;
      margin: 0 auto;
      padding: 0 24px;
    }
    .back-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      color: rgba(255,255,255,0.7);
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      padding: 8px 14px;
      border-radius: var(--radius-md);
      transition: all 0.2s;
      white-space: nowrap;
      background: none;
      border: 1px solid rgba(255,255,255,0.15);
      cursor: pointer;
      font-family: var(--font-body);
    }
    .back-btn:hover { color: #fff; background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.3); }
    .back-btn svg { flex-shrink: 0; }
    .chat-header-info {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .chi-avatar {
      width: 44px; height: 44px; border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: #fff; font-size: 18px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .chat-header-info h2 { font-size: 17px; font-weight: 700; color: #fff; margin: 0; line-height: 1.3; }
    .chat-header-info p { font-size: 12px; color: rgba(255,255,255,0.5); margin: 2px 0 0; }
    .chat-header-status {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; color: #4ade80; font-weight: 600;
      flex-shrink: 0;
    }
    .status-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #4ade80;
      animation: pulse-dot 2s infinite;
    }
    @keyframes pulse-dot {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    /* ======= CENTERED LAYOUT ======= */
    .chat-body-wrapper {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 24px;
    }
    .chat-centered {
      width: 100%;
      max-width: 800px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      height: calc(100vh - 130px);
    }

    /* ======= EQUIPMENT INFO BAR ======= */
    .eq-info-bar {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 20px;
      background: var(--bg-primary);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
      flex-shrink: 0;
    }
    .eib-icon {
      width: 48px; height: 48px;
      border-radius: var(--radius-md);
      display: flex; align-items: center; justify-content: center;
      font-size: 24px;
      flex-shrink: 0;
    }
    .eib-details { flex: 1; }
    .eib-name {
      display: block;
      font-size: 15px; font-weight: 700; color: var(--text-primary);
      margin-bottom: 2px;
    }
    .eib-meta {
      display: block;
      font-size: 12px; color: var(--text-muted);
    }
    .eib-link {
      font-size: 13px; font-weight: 600; color: var(--primary-dark);
      text-decoration: none;
      white-space: nowrap;
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      transition: all 0.2s;
    }
    .eib-link:hover { background: var(--primary-light); border-color: var(--primary); }

    /* ======= CHAT WINDOW ======= */
    .chat-window {
      display: flex;
      flex-direction: column;
      background: var(--bg-primary);
      border-radius: var(--radius-xl);
      border: 1px solid var(--border);
      overflow: hidden;
      box-shadow: var(--shadow-lg);
      flex: 1;
      min-height: 0;
    }

    /* Messages */
    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .chat-empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 40px;
      color: var(--text-muted);
    }
    .ce-icon { font-size: 64px; margin-bottom: 16px; }
    .chat-empty h3 { font-size: 20px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }
    .chat-empty p { font-size: 14px; line-height: 1.6; max-width: 360px; }

    .message { display: flex; align-items: flex-end; gap: 8px; }
    .message-me { justify-content: flex-end; }
    .message-other { justify-content: flex-start; }
    .msg-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: linear-gradient(135deg, #64748b, #475569);
      color: #fff; font-size: 13px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .msg-bubble {
      max-width: 70%;
      padding: 12px 16px;
      border-radius: 18px;
      font-size: 14px;
      line-height: 1.5;
      position: relative;
      animation: msgFadeIn 0.25s ease-out;
    }
    @keyframes msgFadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .message-me .msg-bubble {
      background: var(--primary);
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .message-other .msg-bubble {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: 1px solid var(--border);
      border-bottom-left-radius: 4px;
    }
    .msg-bubble p { margin: 0; }
    .msg-time {
      display: block;
      font-size: 10px;
      margin-top: 6px;
      opacity: 0.6;
    }
    .message-me .msg-time { text-align: right; }

    /* Typing indicator */
    .typing-bubble { padding: 14px 20px; }
    .typing-dots { display: flex; gap: 4px; }
    .typing-dots span {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--text-muted);
      animation: typing-bounce 1.4s infinite ease-in-out;
    }
    .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
    .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typing-bounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40% { transform: scale(1); opacity: 1; }
    }

    /* Quick Questions */
    .quick-questions {
      padding: 16px 24px;
      border-top: 1px solid var(--border);
      background: var(--bg-secondary);
    }
    .qq-label {
      font-size: 12px; font-weight: 700; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 0.5px;
      margin-bottom: 10px;
    }
    .qq-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .qq-btn {
      padding: 8px 16px;
      background: #fff;
      border: 1.5px solid var(--border);
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.2s;
      font-family: var(--font-body);
    }
    .qq-btn:hover {
      border-color: var(--primary);
      color: var(--primary-dark);
      background: var(--primary-light);
      transform: translateY(-1px);
    }

    /* Input Bar */
    .chat-input-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid var(--border);
      background: var(--bg-primary);
    }
    .chat-input {
      flex: 1;
      padding: 14px 20px;
      border: 1.5px solid var(--border);
      border-radius: 28px;
      font-size: 14px;
      outline: none;
      font-family: var(--font-body);
      color: var(--text-primary);
      background: var(--bg-secondary);
      transition: border-color 0.2s, background 0.2s;
    }
    .chat-input:focus { border-color: var(--primary); background: #fff; }
    .chat-input::placeholder { color: var(--text-muted); }
    .send-btn {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--primary);
      color: #fff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      flex-shrink: 0;
    }
    .send-btn:hover { background: var(--primary-dark); transform: scale(1.05); }
    .send-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

    @media (max-width: 640px) {
      .chat-body-wrapper { padding: 12px; }
      .chat-centered { height: calc(100vh - 110px); }
      .chat-header-status { display: none; }
      .eib-link { display: none; }
      .eq-info-bar { padding: 10px 14px; }
      .msg-bubble { max-width: 85%; }
    }
  `]
})
export class ChatComponent implements OnInit, AfterViewChecked {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  @ViewChild('messagesArea') messagesArea!: ElementRef;

  equipment = signal<Equipment | null>(null);
  messages = signal<ChatMessage[]>([]);
  isTyping = signal(false);
  messageText = '';
  private msgIdCounter = 0;
  private shouldScroll = false;

  // Display name: use ownerName from equipment if available, otherwise "Owner Chat"
  ownerDisplayName = computed(() => {
    const eq = this.equipment();
    if (eq && eq.ownerName) {
      return eq.ownerName;
    }
    return 'Owner Chat';
  });

  // First letter for avatar
  ownerInitial = computed(() => {
    const name = this.ownerDisplayName();
    return name.charAt(0).toUpperCase();
  });

  // Subtitle: "Owner of {equipment name}" if equipment loaded
  headerSubtitle = computed(() => {
    const eq = this.equipment();
    if (eq) {
      return `Owner of ${eq.name}`;
    }
    return 'Loading...';
  });

  isFarmer = computed(() => this.auth.hasRole('FARMER' as any));

  showQuickQuestions = computed(() => this.messages().filter(m => m.sender === 'me').length < 3);

  quickQuestions = computed(() => {
    if (this.isFarmer()) {
      return [
        "Is this equipment available today?",
        "Does the rental include a driver/operator?",
        "What is the fuel consumption per hour?",
        "Can you give a discount for a multi-day booking?",
        "Do you provide delivery to my farm?",
        "What happens if the equipment breaks down?"
      ];
    }
    return [
      "What's your experience with this equipment?",
      "How often does it need maintenance?",
      "What are the typical hourly rates in your area?",
      "Is this equipment available for a partnership?",
      "Do you offer any discounts for long-term rentals?",
      "Can you share maintenance tips?"
    ];
  });

  private autoReplies: Record<string, string[]> = {
    'experience': [
      "I've been renting out this equipment for over 2 years now. It's an absolute workhorse and hasn't let me down once!",
      "It's been incredibly reliable. I've used it for both my own farm and rentals, and the performance is top-notch."
    ],
    'maintenance': [
      "I personally service it every 200 hours. The engine oil, filters, and hydraulics are all fully checked. It's field-ready.",
      "It undergoes routine checks before every dispatch. You won't face any operational issues during your rental period."
    ],
    'rate': [
      "My rates are kept very competitive for this area. The value you get is excellent.",
      "Rates fluctuate during harvest season, but right now I can offer you a solid deal if we lock it in."
    ],
    'partnership': [
      "I'm definitely open to a partnership! I'd love to cross-refer clients when either of us is fully booked.",
      "That's a great idea. Collaborating across districts helps us both maximize our fleet's earning potential."
    ],
    'discount': [
      "Absolutely. For multi-day or continuous 8+ hour bookings, I'm happy to offer a 10-15% discount on the total bill.",
      "If you guarantee a longer rental, I can certainly work out a more favorable hourly rate for you."
    ],
    'fuel': [
      "It's quite fuel-efficient! On moderate load, you can expect it to consume about 4-5 liters of diesel per hour.",
      "Fuel consumption is great. Obviously, it depends on the deep tillage or transport load, but it's very economical."
    ],
    'old': [
      "It's a recent 2022 model. Since it's relatively new and serviced frequently, it performs just like a brand new machine.",
      "Bought it about 3 years ago but I keep it in pristine condition. There are no performance drops whatsoever."
    ],
    'available': [
      "Yes, it is fully available today! You can book the dates directly through the platform and I'll confirm instantly.",
      "It's currently parked at my shed and ready to go. Let me know your preferred start time!"
    ],
    'driver': [
      "Currently, this listing is for the equipment only (dry hire). You will need to arrange your own skilled operator.",
      "I just rent out the machinery. You'll need an experienced driver to operate it safely on your farm."
    ],
    'operator': [
      "This is a dry hire listing, meaning the operator is not included. You must have your own driver.",
      "No, you will need to arrange your own skilled operator for this booking."
    ],
    'delivery': [
      "Yes, I can arrange delivery to your farm! There will be a small distance-based transport fee added.",
      "If your farm is within a roughly 15km radius, I can drop it off myself. Let me know the exact location!"
    ],
    'photos': [
      "The photos on the KrishiRent listing are very recent and accurate. It looks exactly as pictured in real life.",
      "What you see is what you get! Those pictures were taken just last week after a fresh wash."
    ],
    'break': [
      "My equipment is heavily maintained, but in the rare event of a breakdown, you won't be charged for the downtime.",
      "KrishiRent support covers major issues, and I am available on-call if any field adjustments are needed."
    ],
    'season': [
      "Kharif season is incredibly busy here. If you're looking to rent during that time, I suggest booking 2 weeks in advance.",
      "Demand spikes during harvesting, but currently there's decent availability."
    ],
    'tips': [
      "My best tip: Always do a quick visual check of the hydraulic hoses before starting the day's work. It saves a lot of hassle!",
      "Keeping a strict log of operating hours helps prevent almost every major breakdown. Preventive maintenance is key."
    ],
    'referral': [
      "Absolutely! Let's set that up. Passing clients securely through the app is a win-win.",
      "It's a great strategy. I often refer out overbookings in peak season to other reliable owners."
    ]
  };

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const eqId = params['equipmentId'];
      if (eqId) {
        this.loadEquipment(+eqId);
      }
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  goBack() {
    // Navigate back to the equipment detail page if we have equipmentId, otherwise home
    const eq = this.equipment();
    if (eq) {
      this.router.navigate(['/equipment', eq.id]);
    } else {
      this.router.navigate(['/']);
    }
  }

  private loadEquipment(id: number) {
    this.api.getEquipmentById(id).subscribe(eq => {
      if (eq && !((eq as any).__apiError)) {
        this.equipment.set(eq);
      }
    });
  }

  sendMessage() {
    const text = this.messageText.trim();
    if (!text) return;

    this.messageText = '';

    const msg: ChatMessage = {
      id: ++this.msgIdCounter,
      text,
      sender: 'me',
      timestamp: new Date()
    };
    this.messages.update(msgs => [...msgs, msg]);
    this.shouldScroll = true;

    // Simulate auto-reply
    this.simulateReply(text);
  }

  sendQuickQuestion(question: string) {
    this.messageText = question;
    this.sendMessage();
  }

  private simulateReply(userMessage: string) {
    this.isTyping.set(true);
    this.shouldScroll = true;

    const delay = 1500 + Math.random() * 2000;

    setTimeout(() => {
      this.isTyping.set(false);
      const reply = this.getAutoReply(userMessage);
      const replyMsg: ChatMessage = {
        id: ++this.msgIdCounter,
        text: reply,
        sender: 'other',
        timestamp: new Date()
      };
      this.messages.update(msgs => [...msgs, replyMsg]);
      this.shouldScroll = true;
    }, delay);
  }

  private getAutoReply(message: string): string {
    const lower = message.toLowerCase();

    for (const [keyword, replies] of Object.entries(this.autoReplies)) {
      if (lower.includes(keyword)) {
        return replies[Math.floor(Math.random() * replies.length)];
      }
    }

    // Generic replies
    const generic = this.isFarmer() ? [
      "Thanks for reaching out! Happy to help.",
      "Let me get back to you with more details shortly.",
      "Yes, many farmers use this without issue. It's very reliable.",
      "Good question! I recommend booking it soon as demand is high this season.",
      "I take good care of my equipment. Feel free to ask anything else."
    ] : [
      "Thanks for reaching out! That's a great question. Let me get back to you with more details.",
      "Interesting! I've had similar thoughts. Feel free to ask anything else about the equipment.",
      "Absolutely — happy to help fellow owners. What else would you like to know?",
      "Good point! In my experience, it really depends on the district and demand. Let's discuss further.",
      "I appreciate the question! Equipment sharing between owners is becoming more popular these days.",
    ];
    return generic[Math.floor(Math.random() * generic.length)];
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      TRACTOR: '🚜', HARVESTER: '🌾', PUMP: '⛽', PLOUGH: '⚙️',
      SEEDER: '🌱', SPRAYER: '💦', THRESHER: '🏭', IRRIGATION: '💧'
    };
    return icons[type] || '🔧';
  }

  getGradient(type: string): string {
    const gradients: Record<string, string> = {
      TRACTOR: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
      HARVESTER: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
      PUMP: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)',
      PLOUGH: 'linear-gradient(135deg,#E7E5E4,#D6D3D1)',
      SEEDER: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)',
      SPRAYER: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
      THRESHER: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)',
      IRRIGATION: 'linear-gradient(135deg,#CFFAFE,#A5F3FC)',
    };
    return gradients[type] || 'linear-gradient(135deg,#F1F5F9,#E2E8F0)';
  }

  private scrollToBottom() {
    try {
      const el = this.messagesArea?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    } catch (err) { }
  }
}
