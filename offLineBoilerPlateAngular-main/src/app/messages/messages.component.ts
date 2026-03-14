// src/app/messages/messages.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ComplaintService } from '@app/_services/complaint.service';
import { SuggestionService } from '@app/_services/suggestion.service';
import { Subscription, forkJoin } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { AIService } from '@app/_services/ai.service';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit, OnDestroy {

  messages: any[] = [];
  allMessages: any[] = [];
  
  // NEW: Active filter property
  activeFilter: string = 'all';
  
  // Modal properties
  showModal = false;
  selectedMessage: any = null;
  aiResponse = '';
  loadingAI = false;
  currentDate = new Date();

  displayedReply = '';
  typingInterval: any;

  showSuggestionModal = false;
  selectedSuggestion: any = null;

  private subscription = new Subscription();

  constructor(
    private complaintService: ComplaintService,
    private suggestionService: SuggestionService,
    private aiService: AIService,
    private http: HttpClient
  ) {}

  // ===============================
  // INIT
  // ===============================
  ngOnInit(): void {
    this.loadAllData();

    // Listen for newly submitted complaints (live update)
    this.subscription.add(
      this.complaintService.complaintAdded$
        .subscribe((newComplaint) => {
          this.allMessages.unshift(newComplaint);
          this.messages = [...this.allMessages];
        })
    );
  }

  // ===============================
  // LOAD DATA
  // ===============================
  loadAllData(): void {
    forkJoin({
      complaints: this.complaintService.getAll(),
      suggestions: this.suggestionService.getAll()
    }).subscribe(({ complaints, suggestions }) => {
      // Merge AI replies into complaints if matched
      const processedComplaints = complaints.map(c => {
        const match = suggestions.find(s =>
          s.messageText === c.messageText &&
          Math.abs(
            new Date(s.created).getTime() -
            new Date(c.created).getTime()
          ) < 1000
        );
        return match ? { ...c, aiReply: match.aiReply, suggestionId: match.id } : c;
      });

      // Combine + sort newest first
      this.allMessages = [
        ...processedComplaints,
        ...suggestions
      ].sort((a, b) =>
        new Date(b.created).getTime() -
        new Date(a.created).getTime()
      );

      this.messages = [...this.allMessages];
    });
  }

  // ===============================
  // FILTERING - UPDATED
  // ===============================
  filterBy(category: string): void {
    this.activeFilter = category;
    if (category === 'all') {
      this.messages = [...this.allMessages];
      return;
    }
    this.messages = this.allMessages.filter(
      m => m.aiCategory === category
    );
  }

  // ===============================
  // OPEN MODAL FROM TABLE
  // ===============================
  openMessageModal(msg: any): void {
    this.selectedMessage = msg;
    this.showModal = true;
    this.aiResponse = '';
    
    // Check if there's already a stored AI reply for suggestions
    if (msg.aiCategory === 'Suggestion' && msg.aiReply) {
      this.aiResponse = msg.aiReply;
    } else {
      // Auto-generate response based on category
      this.generateCategoryResponse(msg);
    }
  }

// ===============================
// GENERATE CATEGORY-BASED RESPONSE
// ===============================
generateCategoryResponse(msg: any): void {
    this.loadingAI = true;
    this.aiResponse = '';
    
    console.log('Generating response for:', { message: msg.messageText, category: msg.aiCategory });
    
    this.aiService.generateResponse(msg.messageText, msg.aiCategory)
        .subscribe({
            next: (data) => {
                console.log('AI Response received:', data);
                this.aiResponse = data.response;
                
                // If it's a suggestion, try to save it to the backend
                if (msg.aiCategory === 'Suggestion') {
                    this.saveSuggestionReply(msg.id, this.aiResponse);
                }
                
                this.loadingAI = false;
                this.currentDate = new Date();
            },
            error: (error) => {
                console.error('Error generating AI response:', error);
                
                // Show more detailed error
                let errorMessage = 'Failed to generate AI response. ';
                if (error.error?.error) {
                    errorMessage += error.error.error;
                } else if (error.message) {
                    errorMessage += error.message;
                } else {
                    errorMessage += 'Please try again.';
                }
                
                // You can show this in an alert or toast
                alert(errorMessage);
                
                this.aiResponse = this.getDefaultResponse(msg.aiCategory);
                this.loadingAI = false;
            }
        });
}

  // ===============================
  // SAVE SUGGESTION REPLY TO BACKEND
  // ===============================
  saveSuggestionReply(suggestionId: number, reply: string): void {
    this.suggestionService.saveReply(suggestionId, reply).subscribe({
      next: (res) => {
        console.log('Suggestion reply saved:', res);
        // Update the local message if needed
        if (this.selectedMessage && this.selectedMessage.id === suggestionId) {
          this.selectedMessage.aiReply = reply;
        }
      },
      error: (err) => console.error('Error saving suggestion reply:', err)
    });
  }

  // ===============================
  // DEFAULT RESPONSES FOR FALLBACK
  // ===============================
  getDefaultResponse(category: string): string {
    switch(category) {
      case 'Complaint':
        return "We sincerely apologize for your experience. Our team is looking into this matter and will reach out to you shortly with a solution. Thank you for bringing this to our attention.";
      case 'Suggestion':
        return "Thank you for your valuable suggestion! We appreciate your input and will carefully consider it as we work to improve our services.";
      case 'Feedback':
        return "Thank you so much for your feedback! We truly value hearing from our customers, and your input helps us serve you better.";
      default:
        return "Thank you for reaching out! How can we help you today? Feel free to let us know if you have any specific questions.";
    }
  }

  // ===============================
  // MODAL CONTROL
  // ===============================
  closeModal(): void {
    this.showModal = false;
    this.selectedMessage = null;
    this.aiResponse = '';
    this.loadingAI = false;
  }

  // ===============================
  // CLEANUP
  // ===============================
  ngOnDestroy(): void {
    clearInterval(this.typingInterval);
    this.subscription.unsubscribe();
  }
}