// ====== PAYMENT SYSTEM CONFIGURATION ======
const CONFIG = {
    // 你的 Wix 成功/失败页面
    SUCCESS_PAGE: 'https://your-username.wixsite.com/yoursite/payment-success',
    FAIL_PAGE: 'https://your-username.wixsite.com/yoursite/payment-fail',
    STORE_NAME: '404WEAR',
    CURRENCY: 'MYR'
};

// ====== MAIN PAYMENT SYSTEM ======
class PaymentSystem {
    constructor() {
        this.orderData = null;
        this.isProcessing = false;
        this.initialize();
    }

    // 初始化支付系统
    initialize() {
        console.log('💰 支付系统初始化...');
        
        // 1. 加载订单数据
        this.loadOrderData();
        
        // 2. 设置事件监听器
        this.setupEventListeners();
        
        // 3. 初始化表单验证
        this.initFormValidation();
        
        // 4. 设置输入格式化
        this.setupInputFormatting();
        
        console.log('✅ 支付系统就绪');
    }

    // ====== ORDER DATA HANDLING ======
    
    // 加载订单数据
    loadOrderData() {
        console.log('📦 加载订单数据...');
        
        try {
            // 方法1：从URL获取数据
            const urlParams = new URLSearchParams(window.location.search);
            console.log('URL参数:', Array.from(urlParams.entries()));
            
            let orderParam = urlParams.get('order');
            
            // 方法2：尝试不同的参数名
            if (!orderParam) {
                const possibleParams = ['data', 'orderData', 'cart', 'checkout'];
                for (const param of possibleParams) {
                    orderParam = urlParams.get(param);
                    if (orderParam) {
                        console.log(`从参数"${param}"获取数据`);
                        break;
                    }
                }
            }
            
            if (orderParam) {
                console.log('找到订单数据，长度:', orderParam.length);
                this.orderData = JSON.parse(decodeURIComponent(orderParam));
                console.log('✅ 订单数据加载成功:', this.orderData);
            } else {
                console.warn('未找到URL订单数据');
                throw new Error('No order data in URL');
            }
            
            // 验证订单数据
            this.validateOrderData();
            
            // 显示订单摘要
            this.displayOrderSummary();
            
        } catch (error) {
            console.error('❌ 加载订单数据失败:', error);
            this.useDemoData();
        }
    }
    
    // 验证订单数据
    validateOrderData() {
        if (!this.orderData) {
            throw new Error('订单数据为空');
        }
        
        // 确保必要字段存在
        this.orderData = {
            orderId: this.orderData.orderId || 'ORD-' + Date.now(),
            store: this.orderData.store || CONFIG.STORE_NAME,
            items: this.orderData.items || [],
            subtotal: this.orderData.subtotal || 0,
            shipping: this.orderData.shipping || 0,
            tax: this.orderData.tax || 0,
            total: this.orderData.total || 0,
            currency: this.orderData.currency || CONFIG.CURRENCY,
            timestamp: this.orderData.timestamp || new Date().toISOString(),
            source: this.orderData.source || 'unknown'
        };
        
        // 如果没有商品，使用测试商品
        if (!this.orderData.items || this.orderData.items.length === 0) {
            console.warn('订单没有商品，添加测试商品');
            this.orderData.items = [
                { name: "测试商品", quantity: 1, price: 54.00 }
            ];
            this.orderData.total = 54.00;
        }
    }
    
    // 使用演示数据
    useDemoData() {
        console.log('使用演示数据...');
        
        this.orderData = {
            orderId: 'DEMO-' + Date.now(),
            store: CONFIG.STORE_NAME,
            items: [
                { name: "Cross Me - Black Edition", quantity: 1, price: 54.00, sku: "404-CROSS-BLK" },
                { name: "Premium T-Shirt", quantity: 2, price: 29.99, sku: "404-TS-PRM" }
            ],
            subtotal: 113.98,
            shipping: 5.00,
            tax: 6.84,
            total: 125.82,
            currency: CONFIG.CURRENCY,
            timestamp: new Date().toISOString(),
            source: 'demo'
        };
        
        console.log('演示数据:', this.orderData);
        this.displayOrderSummary();
        
        // 显示演示模式提示
        this.showMessage('演示模式：使用示例数据', 'info');
    }

    // ====== DISPLAY FUNCTIONS ======
    
    // 显示订单摘要
    displayOrderSummary() {
        if (!this.orderData) return;
        
        console.log('显示订单摘要...');
        
        // 1. 显示商品列表
        this.displayOrderItems();
        
        // 2. 显示金额总计
        this.displayOrderTotals();
        
        // 3. 显示订单信息
        this.displayOrderInfo();
        
        // 4. 更新支付按钮金额
        this.updatePaymentButton();
    }
    
    // 显示商品列表
    displayOrderItems() {
        const container = document.getElementById('orderItems');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.orderData.items.forEach((item, index) => {
            const itemTotal = (item.price * item.quantity).toFixed(2);
            
            const itemElement = document.createElement('div');
            itemElement.className = 'order-item';
            itemElement.innerHTML = `
                <div class="item-info">
                    <h4>${item.name}</h4>
                    ${item.sku ? `<div class="item-meta">SKU: ${item.sku}</div>` : ''}
                </div>
                <div class="item-price">
                    <div class="price">${this.orderData.currency} ${itemTotal}</div>
                    <div class="quantity">数量: ${item.quantity}</div>
                </div>
            `;
            
            container.appendChild(itemElement);
        });
    }
    
    // 显示金额总计
    displayOrderTotals() {
        const subtotal = document.getElementById('subtotal');
        const shipping = document.getElementById('shipping');
        const tax = document.getElementById('tax');
        const grandTotal = document.getElementById('grandTotal');
        
        if (subtotal) subtotal.textContent = `${this.orderData.currency} ${this.orderData.subtotal.toFixed(2)}`;
        if (shipping) shipping.textContent = `${this.orderData.currency} ${this.orderData.shipping.toFixed(2)}`;
        if (tax) tax.textContent = `${this.orderData.currency} ${this.orderData.tax.toFixed(2)}`;
        if (grandTotal) grandTotal.textContent = `${this.orderData.currency} ${this.orderData.total.toFixed(2)}`;
    }
    
    // 显示订单信息
    displayOrderInfo() {
        const storeName = document.getElementById('storeName');
        const orderId = document.getElementById('orderId');
        const orderDate = document.getElementById('orderDate');
        
        if (storeName) storeName.textContent = this.orderData.store;
        if (orderId) orderId.textContent = this.orderData.orderId;
        
        if (orderDate) {
            const date = new Date(this.orderData.timestamp);
            orderDate.textContent = date.toLocaleDateString('en-MY', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }
    
    // 更新支付按钮金额
    updatePaymentButton() {
        const paymentAmount = document.getElementById('paymentAmount');
        if (paymentAmount) {
            paymentAmount.textContent = `${this.orderData.currency} ${this.orderData.total.toFixed(2)}`;
        }
    }

    // ====== FORM HANDLING ======
    
    // 设置事件监听器
    setupEventListeners() {
        // 支付表单提交
        const paymentForm = document.getElementById('paymentForm');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processPayment();
            });
        }
        
        // 取消按钮
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (confirm('确定要取消支付吗？')) {
                    this.cancelPayment();
                }
            });
        }
        
        // 输入实时验证
        const inputs = document.querySelectorAll('#paymentForm input, #paymentForm select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    }
    
    // 初始化表单验证
    initFormValidation() {
        // 设置信用卡输入限制
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                e.target.value = this.formatCardNumber(e.target.value);
            });
        }
        
        // 设置有效期输入限制
        const expiryDate = document.getElementById('expiryDate');
        if (expiryDate) {
            expiryDate.addEventListener('input', (e) => {
                e.target.value = this.formatExpiryDate(e.target.value);
            });
        }
        
        // CVV 输入切换
        const cvv = document.getElementById('cvv');
        if (cvv) {
            cvv.addEventListener('focus', () => {
                cvv.type = 'text';
            });
            
            cvv.addEventListener('blur', () => {
                cvv.type = 'password';
            });
        }
    }
    
    // 设置输入格式化
    setupInputFormatting() {
        // 电话号码格式化
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                e.target.value = this.formatPhoneNumber(e.target.value);
            });
        }
        
        // 邮政编码格式化
        const postcodeInput = document.getElementById('postcode');
        if (postcodeInput) {
            postcodeInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/[^0-9]/g, '').substring(0, 5);
            });
        }
    }
    
    // ====== VALIDATION FUNCTIONS ======
    
    // 验证单个字段
    validateField(field) {
        if (!field) return true;
        
        let isValid = true;
        let errorMessage = '';
        
        switch (field.id) {
            case 'email':
                isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
                errorMessage = '请输入有效的电子邮件地址';
                break;
                
            case 'phone':
                const phoneDigits = field.value.replace(/\D/g, '');
                isValid = phoneDigits.length >= 10;
                errorMessage = '请输入有效的电话号码（至少10位数字）';
                break;
                
            case 'fullName':
                isValid = field.value.trim().length >= 2;
                errorMessage = '请输入完整的姓名';
                break;
                
            case 'address':
                isValid = field.value.trim().length >= 5;
                errorMessage = '请输入完整的地址';
                break;
                
            case 'city':
                isValid = field.value.trim().length >= 2;
                errorMessage = '请输入城市名称';
                break;
                
            case 'postcode':
                isValid = /^\d{4,6}$/.test(field.value.replace(/\s/g, ''));
                errorMessage = '请输入有效的邮政编码';
                break;
                
            case 'cardNumber':
                const cardDigits = field.value.replace(/\s/g, '');
                isValid = /^\d{13,19}$/.test(cardDigits) && this.validateLuhn(cardDigits);
                errorMessage = '请输入有效的信用卡号';
                break;
                
            case 'expiryDate':
                if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(field.value)) {
                    isValid = false;
                    errorMessage = '格式：MM/YY';
                } else {
                    const [month, year] = field.value.split('/');
                    const expiry = new Date(2000 + parseInt(year), parseInt(month));
                    isValid = expiry > new Date();
                    errorMessage = '信用卡已过期';
                }
                break;
                
            case 'cvv':
                isValid = /^\d{3,4}$/.test(field.value);
                errorMessage = '请输入有效的CVV（3-4位数字）';
                break;
        }
        
        if (!isValid && errorMessage) {
            this.showFieldError(field, errorMessage);
        } else {
            this.clearFieldError(field);
        }
        
        return isValid;
    }
    
    // 验证整个表单
    validateForm() {
        const requiredFields = [
            'email', 'phone', 'fullName', 'address', 'city', 
            'postcode', 'country', 'cardNumber', 'expiryDate', 'cvv'
        ];
        
        let isValid = true;
        
        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && !this.validateField(field)) {
                isValid = false;
            }
        });
        
        // 检查条款同意
        const terms = document.getElementById('terms');
        if (terms && !terms.checked) {
            this.showMessage('请同意条款和条件', 'error');
            isValid = false;
        }
        
        return isValid;
    }
    
    // 显示字段错误
    showFieldError(field, message) {
        this.clearFieldError(field);
        
        field.style.borderColor = '#dc3545';
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.cssText = `
            color: #dc3545;
            font-size: 13px;
            margin-top: 5px;
            margin-bottom: 10px;
        `;
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }
    
    // 清除字段错误
    clearFieldError(field) {
        field.style.borderColor = '';
        
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }
    
    // Luhn算法验证信用卡
    validateLuhn(cardNumber) {
        let sum = 0;
        let isEven = false;
        
        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber.charAt(i));
            
            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            
            sum += digit;
            isEven = !isEven;
        }
        
        return (sum % 10) === 0;
    }

    // ====== FORMATTING FUNCTIONS ======
    
    // 格式化信用卡号
    formatCardNumber(value) {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        
        if (parts.length) {
            return parts.join(' ');
        }
        return value;
    }
    
    // 格式化有效期
    formatExpiryDate(value) {
        let v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        
        if (v.length >= 2) {
            v = v.substring(0, 2) + '/' + v.substring(2, 4);
        }
        
        return v.substring(0, 5);
    }
    
    // 格式化电话号码
    formatPhoneNumber(value) {
        const v = value.replace(/\D/g, '');
        
        if (v.length <= 3) {
            return v;
        } else if (v.length <= 6) {
            return v.slice(0, 3) + ' ' + v.slice(3);
        } else if (v.length <= 10) {
            return v.slice(0, 3) + ' ' + v.slice(3, 6) + ' ' + v.slice(6);
        } else {
            return v.slice(0, 3) + ' ' + v.slice(3, 6) + ' ' + v.slice(6, 10);
        }
    }

    // ====== PAYMENT PROCESSING ======
    
    // 处理支付
    async processPayment() {
        if (this.isProcessing) return;
        
        console.log('💳 开始处理支付...');
        
        // 1. 验证表单
        if (!this.validateForm()) {
            this.showMessage('请检查并填写所有必填字段', 'error');
            return;
        }
        
        // 2. 防止重复提交
        this.isProcessing = true;
        this.showProcessingModal();
        this.disableForm(true);
        
        try {
            // 3. 收集表单数据
            const formData = this.collectFormData();
            console.log('表单数据:', formData);
            
            // 4. 模拟支付处理（实际项目中替换为真实API调用）
            const paymentResult = await this.processPaymentAPI(formData);
            
            // 5. 处理结果
            if (paymentResult.success) {
                await this.handlePaymentSuccess(paymentResult);
            } else {
                this.handlePaymentFailure(paymentResult);
            }
            
        } catch (error) {
            console.error('支付过程错误:', error);
            this.handlePaymentFailure({
                success: false,
                errorCode: 'PROCESSING_ERROR',
                message: error.message || '支付处理失败'
            });
        } finally {
            this.isProcessing = false;
        }
    }
    
    // 收集表单数据
    collectFormData() {
        const form = document.getElementById('paymentForm');
        const formData = new FormData(form);
        const data = {};
        
        formData.forEach((value, key) => {
            data[key] = value;
        });
        
        return {
            ...data,
            order: {
                ...this.orderData,
                paymentTimestamp: new Date().toISOString()
            },
            billing: {
                name: data.fullName,
                email: data.email,
                phone: data.phone,
                address: data.address,
                city: data.city,
                postcode: data.postcode,
                country: data.country
            },
            payment: {
                cardLast4: data.cardNumber.slice(-4),
                cardType: this.detectCardType(data.cardNumber)
            }
        };
    }
    
    // 检测信用卡类型
    detectCardType(cardNumber) {
        const cleaned = cardNumber.replace(/\s/g, '');
        
        if (/^4/.test(cleaned)) return 'visa';
        if (/^5[1-5]/.test(cleaned)) return 'mastercard';
        if (/^3[47]/.test(cleaned)) return 'amex';
        if (/^6(?:011|5)/.test(cleaned)) return 'discover';
        
        return 'unknown';
    }
    
    // 模拟支付API
    processPaymentAPI(formData) {
        return new Promise((resolve) => {
            console.log('📡 模拟支付API调用...');
            
            // 模拟网络延迟
            setTimeout(() => {
                // 90%成功率
                const isSuccess = Math.random() > 0.1;
                
                if (isSuccess) {
                    resolve({
                        success: true,
                        transactionId: 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8).toUpperCase(),
                        authorizationCode: 'AUTH_' + Math.random().toString(36).substr(2, 12).toUpperCase(),
                        timestamp: new Date().toISOString(),
                        amount: this.orderData.total,
                        currency: this.orderData.currency,
                        message: '支付成功'
                    });
                } else {
                    resolve({
                        success: false,
                        errorCode: Math.random() > 0.5 ? 'PAYMENT_DECLINED' : 'INSUFFICIENT_FUNDS',
                        message: Math.random() > 0.5 ? 
                            '支付被银行拒绝' : 
                            '信用卡余额不足',
                        timestamp: new Date().toISOString()
                    });
                }
            }, 2000);
        });
    }
    
    // 处理支付成功
    async handlePaymentSuccess(result) {
        console.log('✅ 支付成功:', result);
        
        // 1. 更新处理弹窗
        this.updateProcessingModal('success', '支付成功！');
        
        // 2. 短暂延迟，让用户看到成功信息
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // 3. 隐藏处理弹窗
        this.hideProcessingModal();
        
        // 4. 显示成功消息
        this.showMessage('支付成功！正在跳转...', 'success');
        
        // 5. 构建成功URL
        const successParams = new URLSearchParams({
            orderId: this.orderData.orderId,
            transactionId: result.transactionId,
            amount: this.orderData.total,
            currency: this.orderData.currency,
            timestamp: result.timestamp,
            status: 'completed'
        });
        
        // 6. 跳转到成功页面
        setTimeout(() => {
            const successUrl = CONFIG.SUCCESS_PAGE + '?' + successParams.toString();
            console.log('跳转到成功页面:', successUrl);
            window.location.href = successUrl;
        }, 2000);
    }
    
    // 处理支付失败
    handlePaymentFailure(result) {
        console.error('❌ 支付失败:', result);
        
        // 1. 隐藏处理弹窗
        this.hideProcessingModal();
        this.disableForm(false);
        
        // 2. 显示错误消息
        this.showMessage(`支付失败: ${result.message}`, 'error');
        
        // 3. 启用重试按钮
        this.enableRetryButton();
        
        // 4. 记录失败
        this.logPaymentFailure(result);
    }
    
    // 取消支付
    cancelPayment() {
        const failParams = new URLSearchParams({
            orderId: this.orderData.orderId,
            reason: 'user_cancelled',
            timestamp: new Date().toISOString()
        });
        
        window.location.href = CONFIG.FAIL_PAGE + '?' + failParams.toString();
    }

    // ====== UI HELPER FUNCTIONS ======
    
    // 显示处理中弹窗
    showProcessingModal() {
        const modal = document.getElementById('paymentProcessing');
        if (modal) {
            modal.style.display = 'flex';
        }
    }
    
    // 更新处理中弹窗
    updateProcessingModal(type, message) {
        const modal = document.getElementById('paymentProcessing');
        if (modal) {
            const content = modal.querySelector('.processing-animation');
            if (content) {
                if (type === 'success') {
                    content.innerHTML = `
                        <div style="color: #28a745; font-size: 48px; margin-bottom: 20px;">✓</div>
                        <h3>${message}</h3>
                        <p>正在准备收据...</p>
                    `;
                }
            }
        }
    }
    
    // 隐藏处理中弹窗
    hideProcessingModal() {
        const modal = document.getElementById('paymentProcessing');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    // 禁用/启用表单
    disableForm(disable) {
        const form = document.getElementById('paymentForm');
        if (!form) return;
        
        const elements = form.querySelectorAll('input, select, button');
        elements.forEach(element => {
            element.disabled = disable;
        });
        
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.innerHTML = disable ? 
                '<i class="fas fa-spinner fa-spin"></i> 处理中...' : 
                '<i class="fas fa-lock"></i><span>支付</span><span id="paymentAmount">' + 
                this.orderData.currency + ' ' + this.orderData.total.toFixed(2) + '</span>';
        }
    }
    
    // 启用重试按钮
    enableRetryButton() {
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.innerHTML = `
                <i class="fas fa-redo"></i>
                <span>重试支付</span>
                <span id="paymentAmount">${this.orderData.currency} ${this.orderData.total.toFixed(2)}</span>
            `;
            
            submitBtn.disabled = false;
        }
    }
    
    // 显示消息
    showMessage(text, type = 'info') {
        // 移除现有消息
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // 创建新消息
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.style.cssText = `
            padding: 15px 20px;
            margin: 20px 0;
            border-radius: 8px;
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 10px;
            background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#cce5ff'};
            color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#004085'};
            border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'error' ? '#f5c6cb' : '#b8daff'};
        `;
        
        messageDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${text}</span>
        `;
        
        // 添加到表单顶部
        const form = document.getElementById('paymentForm');
        if (form && form.parentNode) {
            form.parentNode.insertBefore(messageDiv, form);
        }
        
        // 自动消失
        if (type !== 'error') {
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.remove();
                }
            }, 5000);
        }
    }
    
    // 记录支付失败
    logPaymentFailure(result) {
        const failureLog = {
            orderId: this.orderData.orderId,
            error: result,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };
        
        console.log('支付失败记录:', failureLog);
        
        // 在实际项目中，这里可以发送到服务器
        try {
            localStorage.setItem('last_payment_failure', JSON.stringify(failureLog));
        } catch (e) {
            console.log('本地存储失败:', e);
        }
    }
}

// ====== TESTING UTILITIES ======

// 测试数据生成器
function generateTestOrder() {
    return {
        orderId: 'TEST-' + Date.now(),
        store: '404WEAR',
        items: [
            { name: "Cross Me - Premium", quantity: 1, price: 54.00, sku: "CROSS-001" },
            { name: "Basic Tee", quantity: 2, price: 29.99, sku: "TEE-001" },
            { name: "Accessory Pack", quantity: 1, price: 15.50, sku: "ACC-001" }
        ],
        subtotal: 129.48,
        shipping: 8.00,
        tax: 7.77,
        total: 145.25,
        currency: 'MYR',
        timestamp: new Date().toISOString()
    };
}

// 快速测试函数
function quickTest() {
    const testOrder = generateTestOrder();
    const encoded = encodeURIComponent(JSON.stringify(testOrder));
    const testUrl = `${window.location.origin}${window.location.pathname}?order=${encoded}`;
    
    console.log('测试URL:', testUrl);
    window.location.href = testUrl;
}

// ====== INITIALIZATION ======

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 页面加载完成，启动支付系统...');
    
    // 检查URL中是否有测试参数
    const urlParams = new URLSearchParams(window.location.search);
    const testMode = urlParams.get('test');
    
    if (testMode === '1') {
        console.log('测试模式激活');
        // 可以添加测试功能
    }
    
    // 创建支付系统实例
    try {
        window.paymentSystem = new PaymentSystem();
        console.log('🎉 支付系统初始化成功');
    } catch (error) {
        console.error('支付系统初始化失败:', error);
        
        // 紧急恢复
        const emergencyDiv = document.createElement('div');
        emergencyDiv.style.cssText = `
            background: #f8d7da;
            color: #721c24;
            padding: 20px;
            margin: 20px;
            border-radius: 8px;
            border: 1px solid #f5c6cb;
        `;
        emergencyDiv.innerHTML = `
            <h3>⚠️ 支付系统错误</h3>
            <p>${error.message}</p>
            <button onclick="quickTest()" style="
                background: #007bff;
                color: white;
                padding: 10px 20px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 10px;
            ">
                使用测试数据
            </button>
        `;
        
        document.body.insertBefore(emergencyDiv, document.body.firstChild);
    }
    
    // 添加CSS动画
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// ====== GLOBAL HELPERS ======

// 全局测试函数
window.testPaymentSystem = function() {
    if (window.paymentSystem) {
        console.log('当前订单:', window.paymentSystem.orderData);
        
        // 填充测试数据
        const testData = {
            email: 'test@example.com',
            phone: '+60 12 345 6789',
            fullName: 'John Doe',
            address: '123 Test Street',
            city: 'Kuala Lumpur',
            postcode: '50000',
            country: 'MY',
            cardNumber: '4242 4242 4242 4242',
            expiryDate: '12/25',
            cvv: '123'
        };
        
        Object.keys(testData).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = testData[key];
            }
        });
        
        const terms = document.getElementById('terms');
        if (terms) terms.checked = true;
        
        console.log('测试数据已填充');
    } else {
        console.error('支付系统未初始化');
    }
};

// 导出到全局
window.PaymentSystem = PaymentSystem;