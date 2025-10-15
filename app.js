// Bankjämförelse - Dynamisk data från JSON
// Denna fil läser bankdata från JSON-filer och genererar HTML dynamiskt

class BankComparisonApp {
    constructor() {
        this.banks = {};
        this.currentTab = 'aktiebolag';
        this.isLoading = true;
    }

    async init() {
        try {
            await this.loadBankData();
            this.setupEventListeners();
            this.render();
        } catch (error) {
            console.error('Fel vid initialisering:', error);
            this.showError('Kunde inte ladda bankdata. Vänligen försök igen senare.');
        }
    }

    async loadBankData() {
        try {
            // Ladda alla JSON-filer parallellt
            const [handelsbankenFöretag, handelsbankenPrivatpersoner, sebForetag, sebPrivat] = await Promise.all([
                fetch('handelsbanken_företag.json').then(res => res.json()),
                fetch('handelsbanken_privatpersoner.json').then(res => res.json()),
                fetch('seb_foretag.json').then(res => res.json()),
                fetch('seb_privatpersoner.json').then(res => res.json())
            ]);

            this.banks = {
                handelsbanken_företag: handelsbankenFöretag,
                handelsbanken_privatpersoner: handelsbankenPrivatpersoner,
                seb_foretag: sebForetag,
                seb_privatpersoner: sebPrivat
            };

            this.isLoading = false;
        } catch (error) {
            console.error('Fel vid inläsning av bankdata:', error);
            throw error;
        }
    }

    setupEventListeners() {
        // Tab-funktionalitet
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
            
            // Tangentbordsnavigering för tabs
            tab.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.switchTab(e.target.dataset.tab);
                }
            });
        });

        // Sökfunktion
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterContent(e.target.value);
            });
        }

        // Sticky header scroll-effekt
        const stickyHeader = document.querySelector('.sticky-header');
        if (stickyHeader) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    stickyHeader.classList.add('scrolled');
                } else {
                    stickyHeader.classList.remove('scrolled');
                }
            });
        }
    }

    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Uppdatera tab-knappar med aria-attribut
        document.querySelectorAll('.tab').forEach(tab => {
            const isActive = tab.dataset.tab === tabName;
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-selected', isActive);
        });

        // Uppdatera aria-busy under laddning
        const contentContainer = document.getElementById('comparison-content');
        if (contentContainer) {
            contentContainer.setAttribute('aria-busy', 'true');
        }

        // Visa rätt innehåll
        this.render();
        
        // Ta bort aria-busy efter render
        if (contentContainer) {
            setTimeout(() => {
                contentContainer.setAttribute('aria-busy', 'false');
            }, 100);
        }
    }

    render() {
        if (this.isLoading) {
            this.showLoading();
            return;
        }

        const contentContainer = document.getElementById('comparison-content');
        if (!contentContainer) return;

        const bankData = this.getBankDataForTab(this.currentTab);
        contentContainer.innerHTML = this.generateComparisonHTML(bankData);
    }

    getBankDataForTab(tab) {
        if (tab === 'aktiebolag') {
            return {
                handelsbanken: this.banks.handelsbanken_företag,
                seb: this.banks.seb_foretag
            };
        } else if (tab === 'privatpersoner') {
            return {
                handelsbanken: this.banks.handelsbanken_privatpersoner,
                seb: this.banks.seb_privatpersoner
            };
        }
        return {};
    }

    generateComparisonHTML(bankData) {
        const { handelsbanken, seb } = bankData;
        
        return `
            <!-- Bank Headers -->
            <div class="comparison-grid">
                <div class="bank-column">
                    <div class="bank-header handelsbanken-header">
                        <div class="bank-name">${handelsbanken.bank_info.name}</div>
                        <div class="bank-subtitle">${this.getCustomerTypeLabel(handelsbanken.bank_info.customer_type)}</div>
                    </div>
                </div>
                <div class="bank-column">
                    <div class="bank-header seb-header">
                        <div class="bank-name">${seb.bank_info.name}</div>
                        <div class="bank-subtitle">${this.getCustomerTypeLabel(seb.bank_info.customer_type)}</div>
                    </div>
                </div>
            </div>

            <!-- Comparison Sections -->
            <div class="comparison-sections">
                ${this.generateSetupFeesSection(handelsbanken, seb)}
                ${this.generatePackagesSection(handelsbanken, seb)}
                ${this.generateAccountsSection(handelsbanken, seb)}
                ${this.generateStatementsSection(handelsbanken, seb)}
                ${this.generatePaymentsSection(handelsbanken, seb)}
                ${this.generateInternationalPaymentsSection(handelsbanken, seb)}
                ${this.generateBusinessCardsSection(handelsbanken, seb)}
                ${this.generateSwishSection(handelsbanken, seb)}
                ${this.generateEInvoiceSection(handelsbanken, seb)}
                ${this.generateFinancingSection(handelsbanken, seb)}
                ${this.generateCommunicationSection(handelsbanken, seb)}
                ${this.generateInvestmentsSection(handelsbanken, seb)}
                ${this.generatePensionInsuranceSection(handelsbanken, seb)}
                ${this.generateBusinessServicesSection(handelsbanken, seb)}
                ${this.generateOtherServicesSection(handelsbanken, seb)}
            </div>

            ${this.generateSummarySection()}
        `;
    }

    generatePackagesSection(handelsbanken, seb) {
        const hPackage = Object.values(handelsbanken.packages)[0];
        const sPackage = Object.values(seb.packages)[0];

        if (!hPackage && !sPackage) return '';

        return `
            <div class="comparison-section">
                ${hPackage ? this.generatePackageColumn(hPackage, 'handelsbanken') : '<div class="section-column"></div>'}
                ${sPackage ? this.generatePackageColumn(sPackage, 'seb') : '<div class="section-column"></div>'}
            </div>
        `;
    }

    generatePackageColumn(packageData, bank) {
        const offerBadge = packageData.discount ? 
            `<span class="offer-badge">${packageData.discount}</span>` : '';

        return `
            <div class="section-column">
                <h3 class="section-title">2. 📦 Företagspaket och paketlösningar</h3>
                <div class="package-card">
                    <div class="package-title">${packageData.name}</div>
                    <div class="package-price">
                        ${this.formatPrice(packageData)}
                        ${offerBadge}
                    </div>
                    <ul class="package-features">
                        ${packageData.included_services.map(service => 
                            `<li>${service}</li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    generateAccountsSection(handelsbanken, seb) {
        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">3. 💳 Konton och kontotjänster</h3>
                    ${this.generateAccountItems(handelsbanken.accounts)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">3. 💳 Konton och kontotjänster</h3>
                    ${this.generateAccountItems(seb.accounts)}
                </div>
            </div>
        `;
    }

    generateAccountItems(accounts) {
        return Object.values(accounts).map(account => {
            // Beräkna årlig kostnad från olika källor
            let annualCost = account.annual_equivalent;
            
            // Om annual_equivalent saknas, beräkna från monthly_equivalent
            if (annualCost === undefined && account.monthly_equivalent !== undefined) {
                annualCost = account.monthly_equivalent * 12;
            }
            
            // Om båda saknas, använd fee_structure
            if (annualCost === undefined && account.fee_structure) {
                if (account.fee_structure.type === 'annual') {
                    annualCost = account.fee_structure.amount;
                } else if (account.fee_structure.type === 'monthly') {
                    annualCost = account.fee_structure.amount * 12;
                }
            }
            
            // Standardvärde om inget annat finns
            if (annualCost === undefined) {
                annualCost = 0;
            }
            
            const priceValue = this.formatAnnualPrice(annualCost);
            const priceClass = annualCost === 0 ? 'free' : 
                              annualCost > 1000 ? 'expensive' : '';
            
            return `
                <div class="price-item">
                    <span class="price-label">${account.name}</span>
                    <span class="price-value ${priceClass}">${priceValue}</span>
                </div>
            `;
        }).join('');
    }

    generateStatementsSection(handelsbanken, seb) {
        const hStatements = handelsbanken.account_statements || {};
        const sStatements = seb.account_statements || {};

        if (Object.keys(hStatements).length === 0 && Object.keys(sStatements).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">4. 📄 Kontoutdrag och rapporter</h3>
                    ${this.generateStatementItems(hStatements)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">4. 📄 Kontoutdrag och rapporter</h3>
                    ${this.generateStatementItems(sStatements)}
                </div>
            </div>
        `;
    }

    generateStatementItems(statements) {
        let html = '';
        
        // Kontoutdragen kan vara antingen direkta objekt eller nästlade i kategorier
        Object.values(statements).forEach(item => {
            if (typeof item === 'object') {
                if (item.name) {
                    // Detta är ett direkt kontoutdrag-objekt
                    const price = this.formatTransactionPrice(item);
                    const priceClass = item.fee_structure?.amount === 0 ? 'free' : '';
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${item.name}</span>
                            <span class="price-value ${priceClass}">${price}</span>
                        </div>
                    `;
                } else {
                    // Detta är en kategori med flera kontoutdrag
                    Object.values(item).forEach(statement => {
                        if (typeof statement === 'object' && statement.name) {
                            const price = this.formatTransactionPrice(statement);
                            const priceClass = statement.fee_structure?.amount === 0 ? 'free' : '';
                            
                            html += `
                                <div class="price-item">
                                    <span class="price-label">${statement.name}</span>
                                    <span class="price-value ${priceClass}">${price}</span>
                                </div>
                            `;
                        }
                    });
                }
            }
        });
        
        return html;
    }

    generatePaymentsSection(handelsbanken, seb) {
        const hDomestic = handelsbanken.payments?.domestic || {};
        const sDomestic = seb.payments?.domestic || {};

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">5. 💸 Betalningar inom Sverige</h3>
                    ${this.generateDomesticPaymentItems(hDomestic)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">5. 💸 Betalningar inom Sverige</h3>
                    ${this.generateDomesticPaymentItems(sDomestic)}
                </div>
            </div>
        `;
    }

    generateDomesticPaymentItems(payments) {
        let html = '';
        
        // Visa transaktionsnot om den finns
        if (payments.transaction_note) {
            html += `
                <div class="price-item note">
                    <span class="price-label">${payments.transaction_note}</span>
                    <span class="price-value"></span>
                </div>
            `;
        }

        // Elektroniska betalningar
        if (payments.electronic_payments) {
            html += this.generatePaymentCategoryItems(payments.electronic_payments, 'Elektroniska betalningar');
        }

        // Manuella betalningar
        if (payments.manual_payments) {
            html += this.generatePaymentCategoryItems(payments.manual_payments, 'Manuella betalningar');
        }

        // Filkommunikation
        if (payments.file_communication) {
            html += this.generatePaymentCategoryItems(payments.file_communication, 'Filkommunikation');
        }

        // Autogirotjänster
        if (payments.autogiro_services) {
            html += this.generatePaymentCategoryItems(payments.autogiro_services, 'Autogirotjänster');
        }

        // Övriga tjänster
        if (payments.other_services) {
            html += this.generatePaymentCategoryItems(payments.other_services, 'Övriga tjänster');
        }

        return html;
    }

    generatePaymentCategoryItems(category, categoryName) {
        let html = '';
        
        // Avgående betalningar
        if (category.outgoing) {
            Object.values(category.outgoing).forEach(payment => {
                if (payment.name) {
                    const price = this.formatTransactionPrice(payment);
                    const priceClass = payment.fee_structure?.amount === 0 ? 'free' : '';
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${payment.name}</span>
                            <span class="price-value ${priceClass}">${price}</span>
                        </div>
                    `;
                }
            });
        }

        // Ankommande betalningar
        if (category.incoming) {
            Object.values(category.incoming).forEach(payment => {
                if (payment.name) {
                    const price = this.formatTransactionPrice(payment);
                    const priceClass = payment.fee_structure?.amount === 0 ? 'free' : '';
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${payment.name}</span>
                            <span class="price-value ${priceClass}">${price}</span>
                        </div>
                    `;
                }
            });
        }

        // Rapportering (för filkommunikation)
        if (category.reporting) {
            Object.values(category.reporting).forEach(payment => {
                if (payment.name) {
                    const price = this.formatTransactionPrice(payment);
                    const priceClass = payment.fee_structure?.amount === 0 ? 'free' : '';
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${payment.name}</span>
                            <span class="price-value ${priceClass}">${price}</span>
                        </div>
                    `;
                }
            });
        }

        return html;
    }

    generateInternationalPaymentsSection(handelsbanken, seb) {
        const hInternational = handelsbanken.payments?.international || {};
        const sInternational = seb.payments?.international || {};

        if (Object.keys(hInternational).length === 0 && Object.keys(sInternational).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">6. 🌍 Internationella betalningar</h3>
                    ${this.generateInternationalPaymentItems(hInternational)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">6. 🌍 Internationella betalningar</h3>
                    ${this.generateInternationalPaymentItems(sInternational)}
                </div>
            </div>
        `;
    }

    generateInternationalPaymentItems(payments) {
        let html = '';
        
        // Avgående betalningar
        if (payments.outgoing) {
            Object.values(payments.outgoing).forEach(category => {
                if (typeof category === 'object') {
                    Object.values(category).forEach(payment => {
                        if (typeof payment === 'object' && payment.name) {
                            const price = this.formatTransactionPrice(payment);
                            const priceClass = payment.fee_structure?.amount > 500 ? 'expensive' : '';
                            
                            html += `
                                <div class="price-item">
                                    <span class="price-label">${payment.name}</span>
                                    <span class="price-value ${priceClass}">${price}</span>
                                </div>
                            `;
                        }
                    });
                }
            });
        }
        
        // Ankommande betalningar
        if (payments.incoming) {
            Object.values(payments.incoming).forEach(payment => {
                if (typeof payment === 'object' && payment.name) {
                    const price = this.formatTransactionPrice(payment);
                    const priceClass = payment.fee_structure?.amount > 500 ? 'expensive' : '';
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${payment.name}</span>
                            <span class="price-value ${priceClass}">${price}</span>
                        </div>
                    `;
                }
            });
        }
        
        return html;
    }

    generateBusinessCardsSection(handelsbanken, seb) {
        const hCards = handelsbanken.business_cards || {};
        const sCards = seb.business_cards || {};

        if (Object.keys(hCards).length === 0 && Object.keys(sCards).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">7. 💳 Betalkort och företagskort</h3>
                    ${this.generateBusinessCardItems(hCards)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">7. 💳 Betalkort och företagskort</h3>
                    ${this.generateBusinessCardItems(sCards)}
                </div>
            </div>
        `;
    }

    generateBusinessCardItems(cards) {
        return Object.values(cards).map(card => {
            if (!card.name) return '';
            
            let price = '';
            let annualCost = card.annual_equivalent;
            
            // Beräkna från monthly_equivalent om det finns
            if (annualCost === undefined && card.monthly_equivalent !== undefined) {
                annualCost = card.monthly_equivalent * 12;
            }
            
            // Använd fee_structure om det finns
            if (annualCost === undefined && card.fee_structure) {
                if (card.fee_structure.type === 'annual') {
                    annualCost = card.fee_structure.amount;
                } else if (card.fee_structure.type === 'monthly') {
                    annualCost = card.fee_structure.amount * 12;
                }
            }
            
            if (annualCost !== undefined) {
                price = this.formatAnnualPrice(annualCost);
            } else if (card.fee_structure) {
                price = this.formatTransactionPrice(card);
            } else {
                price = '0 kr/år';
            }

            const priceClass = annualCost === 0 ? 'free' : '';
            
            return `
                <div class="price-item">
                    <span class="price-label">${card.name}</span>
                    <span class="price-value ${priceClass}">${price}</span>
                </div>
            `;
        }).join('');
    }

    generateSwishSection(handelsbanken, seb) {
        const hSwish = handelsbanken.additional_services?.swish_services || handelsbanken.additional_services?.swish || {};
        const sSwish = seb.additional_services?.swish_services || seb.additional_services?.swish || {};

        if (Object.keys(hSwish).length === 0 && Object.keys(sSwish).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">8. 📱 Swish-tjänster</h3>
                    ${this.generateSwishItems(hSwish)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">8. 📱 Swish-tjänster</h3>
                    ${this.generateSwishItems(sSwish)}
                </div>
            </div>
        `;
    }

    generateSwishItems(swish) {
        let html = '';
        
        Object.values(swish).forEach(service => {
            if (typeof service === 'object' && service.name) {
                let annualCost = service.annual_equivalent;
                
                // Beräkna från monthly_equivalent
                if (annualCost === undefined && service.monthly_equivalent !== undefined) {
                    annualCost = service.monthly_equivalent * 12;
                }
                
                // Använd fee_structure
                if (annualCost === undefined && service.fee_structure) {
                    if (service.fee_structure.type === 'annual') {
                        annualCost = service.fee_structure.amount;
                    } else if (service.fee_structure.type === 'monthly') {
                        annualCost = service.fee_structure.amount * 12;
                    }
                }
                
                const price = annualCost !== undefined ? 
                    this.formatAnnualPrice(annualCost) :
                    this.formatTransactionPrice(service);
                
                const priceClass = annualCost === 0 || 
                                  service.fee_structure?.amount === 0 ? 'free' : '';
                
                html += `
                    <div class="price-item">
                        <span class="price-label">${service.name}</span>
                        <span class="price-value ${priceClass}">${price}</span>
                    </div>
                `;
            }
        });

        return html;
    }

    generateEInvoiceSection(handelsbanken, seb) {
        const hEInvoice = handelsbanken.additional_services?.e_invoice || 
                         handelsbanken.additional_services?.other_services?.e_invoice_reception ? 
                         { e_invoice_reception: handelsbanken.additional_services.other_services.e_invoice_reception } : {};
        const sEInvoice = seb.additional_services?.e_invoice || {};

        if (Object.keys(hEInvoice).length === 0 && Object.keys(sEInvoice).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">9. 📄 E-faktura och fakturatjänster</h3>
                    ${this.generateEInvoiceItems(hEInvoice)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">9. 📄 E-faktura och fakturatjänster</h3>
                    ${this.generateEInvoiceItems(sEInvoice)}
                </div>
            </div>
        `;
    }

    generateEInvoiceItems(eInvoice) {
        let html = '';
        
        Object.values(eInvoice).forEach(service => {
            if (typeof service === 'object' && service.name) {
                let annualCost = service.annual_equivalent;
                
                // Beräkna från monthly_equivalent
                if (annualCost === undefined && service.monthly_equivalent !== undefined) {
                    annualCost = service.monthly_equivalent * 12;
                }
                
                // Använd fee_structure
                if (annualCost === undefined && service.fee_structure) {
                    if (service.fee_structure.type === 'annual') {
                        annualCost = service.fee_structure.amount;
                    } else if (service.fee_structure.type === 'monthly') {
                        annualCost = service.fee_structure.amount * 12;
                    }
                }
                
                const price = annualCost !== undefined ? 
                    this.formatAnnualPrice(annualCost) :
                    this.formatTransactionPrice(service);
                
                html += `
                    <div class="price-item">
                        <span class="price-label">${service.name}</span>
                        <span class="price-value">${price}</span>
                    </div>
                `;
            }
        });

        return html;
    }

    generateFinancingSection(handelsbanken, seb) {
        const hFinancing = handelsbanken.financing || {};
        const sFinancing = seb.financing || seb.other_services?.financing || {};

        if (Object.keys(hFinancing).length === 0 && Object.keys(sFinancing).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">10. 💰 Finansiering och lån</h3>
                    ${this.generateFinancingItems(hFinancing)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">10. 💰 Finansiering och lån</h3>
                    ${this.generateFinancingItems(sFinancing)}
                </div>
            </div>
        `;
    }

    generateFinancingItems(financing) {
        let html = '';
        
        Object.values(financing).forEach(service => {
            if (typeof service === 'object' && service.name) {
                const price = this.formatFinancingPrice(service);
                
                html += `
                    <div class="price-item">
                        <span class="price-label">${service.name}</span>
                        <span class="price-value">${price}</span>
                    </div>
                `;
            }
        });

        return html;
    }

    generateSetupFeesSection(handelsbanken, seb) {
        const hSetup = handelsbanken.setup_fees || {};
        const sSetup = seb.setup_fees || {};

        if (Object.keys(hSetup).length === 0 && Object.keys(sSetup).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">1. 🚀 Uppläggningsavgifter och startavgifter</h3>
                    ${this.generateSetupFeeItems(hSetup)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">1. 🚀 Uppläggningsavgifter och startavgifter</h3>
                    ${this.generateSetupFeeItems(sSetup)}
                </div>
            </div>
        `;
    }

    generateSetupFeeItems(setupFees) {
        return Object.values(setupFees).map(fee => {
            if (!fee.name) return '';
            
            const price = this.formatTransactionPrice(fee);
            
            return `
                <div class="price-item">
                    <span class="price-label">${fee.name}</span>
                    <span class="price-value">${price}</span>
                </div>
            `;
        }).join('');
    }

    generateCommunicationSection(handelsbanken, seb) {
        const hComm = {
            ...handelsbanken.additional_services?.communication_solutions || {},
            ...handelsbanken.additional_services?.bankid_corporate ? { bankid: handelsbanken.additional_services.bankid_corporate } : {},
            ...handelsbanken.additional_services?.vpn_bankgiro || {}
        };
        const sComm = {
            ...seb.additional_services?.communication_methods || {},
            ...seb.additional_services?.internetbanken_företag ? { internetbanken: seb.additional_services.internetbanken_företag } : {},
            ...seb.additional_services?.c_i_online || {}
        };

        if (Object.keys(hComm).length === 0 && Object.keys(sComm).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">11. 🔗 Kommunikation och integration</h3>
                    ${this.generateCommunicationItems(hComm)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">11. 🔗 Kommunikation och integration</h3>
                    ${this.generateCommunicationItems(sComm)}
                </div>
            </div>
        `;
    }

    generateCommunicationItems(comm) {
        return Object.values(comm).map(item => {
            if (typeof item !== 'object' || !item.name) return '';
            
            let annualCost = item.annual_equivalent;
            
            if (annualCost === undefined && item.monthly_equivalent !== undefined) {
                annualCost = item.monthly_equivalent * 12;
            }
            
            if (annualCost === undefined && item.fee_structure) {
                if (item.fee_structure.type === 'annual') {
                    annualCost = item.fee_structure.amount;
                } else if (item.fee_structure.type === 'monthly') {
                    annualCost = item.fee_structure.amount * 12;
                }
            }
            
            const price = annualCost !== undefined ? 
                this.formatAnnualPrice(annualCost) :
                this.formatTransactionPrice(item);
            
            const priceClass = annualCost === 0 || item.fee_structure?.amount === 0 ? 'free' : '';
            
            return `
                <div class="price-item">
                    <span class="price-label">${item.name}</span>
                    <span class="price-value ${priceClass}">${price}</span>
                </div>
            `;
        }).join('');
    }

    generateInvestmentsSection(handelsbanken, seb) {
        const hInv = handelsbanken.investment_services || {};
        const sInv = seb.investment_services || seb.service_account_securities || {};

        if (Object.keys(hInv).length === 0 && Object.keys(sInv).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">12. 📈 Spara, placera och värdepapper</h3>
                    ${this.generateInvestmentItems(hInv)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">12. 📈 Spara, placera och värdepapper</h3>
                    ${this.generateInvestmentItems(sInv)}
                </div>
            </div>
        `;
    }

    generateInvestmentItems(investments) {
        let html = '';
        
        // Investeringstjänster kan vara nästlade i kategorier
        Object.values(investments).forEach(category => {
            if (typeof category === 'object') {
                if (category.name) {
                    // Det här är ett enskilt objekt med namn
                    const price = this.formatTransactionPrice(category);
                    const priceClass = category.fee_structure?.amount === 0 ? 'free' : '';
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${category.name}</span>
                            <span class="price-value ${priceClass}">${price}</span>
                        </div>
                    `;
                } else {
                    // Det här är en kategori med fler objekt
                    Object.values(category).forEach(item => {
                        if (typeof item === 'object' && item.name) {
                            const price = this.formatTransactionPrice(item);
                            const priceClass = item.fee_structure?.amount === 0 ? 'free' : '';
                            
                            html += `
                                <div class="price-item">
                                    <span class="price-label">${item.name}</span>
                                    <span class="price-value ${priceClass}">${price}</span>
                                </div>
                            `;
                        }
                    });
                }
            }
        });
        
        return html;
    }

    generatePensionInsuranceSection(handelsbanken, seb) {
        const hPension = handelsbanken.insurance_pension || {};
        const sPension = seb.insurance_pension || {};

        if (Object.keys(hPension).length === 0 && Object.keys(sPension).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">13. 🛡️ Pension och försäkring</h3>
                    ${this.generatePensionInsuranceItems(hPension)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">13. 🛡️ Pension och försäkring</h3>
                    ${this.generatePensionInsuranceItems(sPension)}
                </div>
            </div>
        `;
    }

    generatePensionInsuranceItems(pension) {
        let html = '';
        
        Object.values(pension).forEach(item => {
            if (typeof item === 'object' && item.name) {
                // Skapa en beskrivning från de olika fälten
                let description = '';
                if (item.sick_insurance) description += `Sjukförsäkring: ${item.sick_insurance}`;
                if (item.monthly_benefit) description += ` | Månadsersättning: ${item.monthly_benefit} kr`;
                if (item.waiting_period) description += ` | Karenstid: ${item.waiting_period}`;
                if (item.pension_saving) description += ` | Pensionssparande: ${item.pension_saving}`;
                if (item.premium_exemption) description += ` | Premiebefrielse: ${item.premium_exemption}`;
                
                const displayText = description || (item.description || this.formatTransactionPrice(item));
                
                html += `
                    <div class="price-item">
                        <span class="price-label">${item.name}</span>
                        <span class="price-value">${displayText}</span>
                    </div>
                `;
            }
        });
        
        return html;
    }

    generateBusinessServicesSection(handelsbanken, seb) {
        const hBusiness = handelsbanken.business_services || {};
        const sBusiness = seb.business_services || {};

        if (Object.keys(hBusiness).length === 0 && Object.keys(sBusiness).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">14. 🛠️ Affärstjänster och verktyg</h3>
                    ${this.generateBusinessServiceItems(hBusiness)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">14. 🛠️ Affärstjänster och verktyg</h3>
                    ${this.generateBusinessServiceItems(sBusiness)}
                </div>
            </div>
        `;
    }

    generateBusinessServiceItems(services) {
        let html = '';
        
        Object.values(services).forEach(item => {
            if (typeof item === 'object') {
                if (item.name) {
                    // Detta är en direkt tjänst
                    let annualCost = item.annual_equivalent;
                    
                    if (annualCost === undefined && item.monthly_equivalent !== undefined) {
                        annualCost = item.monthly_equivalent * 12;
                    }
                    
                    if (annualCost === undefined && item.fee_structure) {
                        if (item.fee_structure.type === 'annual') {
                            annualCost = item.fee_structure.amount;
                        } else if (item.fee_structure.type === 'monthly') {
                            annualCost = item.fee_structure.amount * 12;
                        }
                    }
                    
                    const price = annualCost !== undefined ? 
                        this.formatAnnualPrice(annualCost) :
                        this.formatTransactionPrice(item);
                    
                    html += `
                        <div class="price-item">
                            <span class="price-label">${item.name}</span>
                            <span class="price-value">${price}</span>
                        </div>
                    `;
                } else {
                    // Detta är en kategori med fler tjänster
                    Object.values(item).forEach(subItem => {
                        if (typeof subItem === 'object' && subItem.name) {
                            let annualCost = subItem.annual_equivalent;
                            
                            if (annualCost === undefined && subItem.monthly_equivalent !== undefined) {
                                annualCost = subItem.monthly_equivalent * 12;
                            }
                            
                            if (annualCost === undefined && subItem.fee_structure) {
                                if (subItem.fee_structure.type === 'annual') {
                                    annualCost = subItem.fee_structure.amount;
                                } else if (subItem.fee_structure.type === 'monthly') {
                                    annualCost = subItem.fee_structure.amount * 12;
                                }
                            }
                            
                            const price = annualCost !== undefined ? 
                                this.formatAnnualPrice(annualCost) :
                                this.formatTransactionPrice(subItem);
                            
                            html += `
                                <div class="price-item">
                                    <span class="price-label">${subItem.name}</span>
                                    <span class="price-value">${price}</span>
                                </div>
                            `;
                        }
                    });
                }
            }
        });
        
        return html;
    }

    generateOtherServicesSection(handelsbanken, seb) {
        const hOther = handelsbanken.additional_services?.other_services || handelsbanken.other_services || {};
        const sOther = seb.other_services || {};

        if (Object.keys(hOther).length === 0 && Object.keys(sOther).length === 0) {
            return '';
        }

        return `
            <div class="comparison-section">
                <div class="section-column">
                    <h3 class="section-title">15. ⚙️ Övriga tjänster och avgifter</h3>
                    ${this.generateOtherServiceItems(hOther)}
                </div>
                <div class="section-column">
                    <h3 class="section-title">15. ⚙️ Övriga tjänster och avgifter</h3>
                    ${this.generateOtherServiceItems(sOther)}
                </div>
            </div>
        `;
    }

    generateOtherServiceItems(services) {
        return Object.values(services).map(item => {
            if (typeof item !== 'object' || !item.name) return '';
            
            const price = this.formatTransactionPrice(item);
            
            return `
                <div class="price-item">
                    <span class="price-label">${item.name}</span>
                    <span class="price-value">${price}</span>
                </div>
            `;
        }).join('');
    }

    generateSummarySection() {
        return `
            <div class="comparison-summary">
                <h3 class="summary-title">📊 Jämförelse sammanfattning</h3>
                <div class="summary-grid">
                    ${this.generateSummaryItems()}
                </div>
                ${this.generateRecommendations()}
            </div>
        `;
    }

    generateSummaryItems() {
        // Hämta data för aktuell flik
        const bankData = this.getBankDataForTab(this.currentTab);
        const { handelsbanken, seb } = bankData;

        const summaryItems = [];

        // Jämför paketpriser
        const hPackage = Object.values(handelsbanken.packages)[0];
        const sPackage = Object.values(seb.packages)[0];

        if (hPackage && sPackage) {
            // Beräkna priser från olika källor
            let hPrice = hPackage.annual_equivalent;
            if (hPrice === undefined && hPackage.fee_structure?.type === 'annual') {
                hPrice = hPackage.fee_structure.amount;
            } else if (hPrice === undefined && hPackage.monthly_equivalent) {
                hPrice = hPackage.monthly_equivalent * 12;
            }
            hPrice = hPrice || 0;
            
            let sPrice = sPackage.annual_equivalent;
            if (sPrice === undefined && sPackage.fee_structure?.type === 'annual') {
                sPrice = sPackage.fee_structure.amount;
            } else if (sPrice === undefined && sPackage.monthly_equivalent) {
                sPrice = sPackage.monthly_equivalent * 12;
            }
            sPrice = sPrice || 0;
            
            const winner = hPrice < sPrice ? 'Handelsbanken' : 'SEB';
            const cheaper = Math.min(hPrice, sPrice);
            const expensive = Math.max(hPrice, sPrice);

            summaryItems.push({
                title: `Billigast paket (${this.getCustomerTypeLabel(this.currentTab)})`,
                winner: winner,
                comparison: `${cheaper} kr/år vs ${expensive} kr/år`
            });
        }

        // Jämför grundkonto
        const hAccount = handelsbanken.accounts?.basic_sek_account;
        const sAccount = seb.accounts?.basic_sek_account;

        if (hAccount && sAccount) {
            const hPrice = hAccount.annual_equivalent || 0;
            const sPrice = sAccount.annual_equivalent || 0;
            const winner = hPrice < sPrice ? 'Handelsbanken' : 'SEB';

            summaryItems.push({
                title: 'Billigast grundkonto',
                winner: winner,
                comparison: `${Math.min(hPrice, sPrice)} kr/år vs ${Math.max(hPrice, sPrice)} kr/år`
            });
        }

        // Jämför bankgiro
        const hBankgiro = handelsbanken.accounts?.bankgiro_number;
        const sBankgiro = seb.accounts?.bankgiro_number;

        if (hBankgiro && sBankgiro) {
            const hPrice = hBankgiro.annual_equivalent || 0;
            const sPrice = sBankgiro.annual_equivalent || 0;
            const winner = hPrice < sPrice ? 'Handelsbanken' : 'SEB';

            summaryItems.push({
                title: 'Billigast bankgiro',
                winner: winner,
                comparison: `${Math.min(hPrice, sPrice)} kr vs ${Math.max(hPrice, sPrice)} kr/år`
            });
        }

        return summaryItems.map(item => `
            <div class="summary-item">
                <h4>${item.title}</h4>
                <div class="value winner">${item.winner}</div>
                <p>${item.comparison}</p>
            </div>
        `).join('');
    }

    generateRecommendations() {
        const isAktiebolag = this.currentTab === 'aktiebolag';
        
        return `
            <div class="highlight-box">
                <h3>💡 Rekommendation</h3>
                <p>
                    ${isAktiebolag ? 
                        'För Aktiebolag: SEB Företagspaketet är ofta billigast, men Handelsbanken kan ge bättre värde för företag med många transaktioner tack vare inkluderade överföringar.' :
                        'För Privatpersoner: SEB Enkla firman är billigast, men jämför alltid utifrån dina specifika behov.'
                    }
                </p>
            </div>

            <div class="highlight-box">
                <h3>📋 Viktiga skillnader att tänka på</h3>
                <ul style="text-align: left; margin: 20px 0;">
                    <li><strong>Handelsbanken:</strong> Gratis valutakonton, inkluderade transaktioner</li>
                    <li><strong>SEB:</strong> Billigare Swish-tjänster, gratis BankID-kort</li>
                    <li><strong>Gemensamt:</strong> Liknande grundbetalningar, samma startavgifter</li>
                </ul>
            </div>
        `;
    }

    // Hjälpfunktioner för formatering
    formatPrice(packageData) {
        let annualCost = packageData.annual_equivalent;
        
        // Om annual_equivalent saknas, beräkna från fee_structure
        if (annualCost === undefined && packageData.fee_structure) {
            if (packageData.fee_structure.type === 'annual') {
                annualCost = packageData.fee_structure.amount;
            } else if (packageData.fee_structure.type === 'monthly') {
                annualCost = packageData.fee_structure.amount * 12;
            }
        }
        
        // Om annual_equivalent saknas, beräkna från monthly_equivalent
        if (annualCost === undefined && packageData.monthly_equivalent !== undefined) {
            annualCost = packageData.monthly_equivalent * 12;
        }
        
        if (annualCost !== undefined) {
            const monthly = packageData.monthly_equivalent || (annualCost / 12);
            return `${annualCost} kr/år`;
        }
        
        return 'Kontakta banken';
    }

    formatAnnualPrice(amount) {
        if (amount === undefined || amount === null) return '0 kr/år';
        if (amount === 0) return '0 kr/år';
        // Avrunda till närmaste heltal för bättre presentation
        return `${Math.round(amount)} kr/år`;
    }

    formatTransactionPrice(item) {
        if (!item.fee_structure) return 'N/A';
        
        const { type, amount, currency } = item.fee_structure;
        
        if (amount === 0) return '0 kr';
        
        switch (type) {
            case 'per_transaction':
                return `${amount} ${currency || 'kr'}`;
            case 'annual':
                return `${amount} ${currency || 'kr'}/år`;
            case 'monthly':
                return `${amount} ${currency || 'kr'}/månad`;
            case 'percentage':
                return `${amount}%`;
            case 'one_time':
            case 'setup':
                return `${amount} ${currency || 'kr'}`;
            default:
                return `${amount} ${currency || 'kr'}`;
        }
    }

    formatFinancingPrice(item) {
        if (item.description) {
            return item.description;
        }
        return this.formatTransactionPrice(item);
    }

    getCustomerTypeLabel(type) {
        const labels = {
            'aktiebolag': 'Företagskunder',
            'företag': 'Företagskunder',
            'privatpersoner': 'Privatpersoner'
        };
        return labels[type] || 'Kunder';
    }

    filterContent(searchTerm) {
        const items = document.querySelectorAll('.price-item, .package-card');
        const term = searchTerm.toLowerCase();

        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(term)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }

    showLoading() {
        const contentContainer = document.getElementById('comparison-content');
        if (contentContainer) {
            contentContainer.setAttribute('aria-busy', 'true');
            contentContainer.innerHTML = `
                <div class="loading">
                    <div class="loading-spinner" role="status" aria-label="Laddar bankdata">
                        <span class="sr-only">Laddar bankdata...</span>
                    </div>
                </div>
            `;
        }
    }

    showError(message) {
        const contentContainer = document.getElementById('comparison-content');
        if (contentContainer) {
            contentContainer.setAttribute('aria-busy', 'false');
            contentContainer.innerHTML = `
                <div style="text-align: center; padding: var(--spacing-xxl); color: var(--color-error);" role="alert">
                    <h2 style="margin-bottom: var(--spacing-md); font-size: var(--font-size-h2);">Fel</h2>
                    <p style="font-size: var(--font-size-large);">${message}</p>
                </div>
            `;
        }
    }
}

// Initiera appen när sidan laddas
document.addEventListener('DOMContentLoaded', () => {
    const app = new BankComparisonApp();
    app.init();
});

