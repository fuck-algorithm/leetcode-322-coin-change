const { chromium } = require('playwright');

async function testCoinChangeVisualization() {
  console.log('🚀 开始测试零钱兑换可视化应用...');
  
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    // 访问应用
    console.log('📱 访问应用页面...');
    await page.goto('http://localhost:17721');
    await page.waitForLoadState('networkidle');
    
    // 等待页面加载完成
    await page.waitForSelector('.visualization-canvas', { timeout: 10000 });
    console.log('✅ 页面加载完成');
    
    // 测试算法选择
    console.log('🔄 测试算法选择...');
    // 等待算法选择器加载
    await page.waitForSelector('select', { timeout: 10000 });
    const algorithmSelector = page.locator('select').first();
    console.log('✅ 找到算法选择器');
    
    // 检查当前选中的算法
    const currentValue = await algorithmSelector.inputValue();
    console.log(`当前选中的算法: ${currentValue}`);
    
    // 测试输入设置
    console.log('📝 设置输入参数...');
    // 等待输入控件加载
    await page.waitForSelector('input', { timeout: 5000 });
    
    // 查找所有输入框
    const inputs = await page.locator('input').all();
    console.log(`找到 ${inputs.length} 个输入框`);
    
    // 尝试找到硬币和金额输入框
    let coinsInput = null;
    let amountInput = null;
    
    for (const input of inputs) {
      const type = await input.getAttribute('type');
      const placeholder = await input.getAttribute('placeholder');
      console.log(`输入框类型: ${type}, 占位符: ${placeholder}`);
      
      if (type === 'text' || (placeholder && placeholder.includes('硬币'))) {
        coinsInput = input;
      } else if (type === 'number') {
        amountInput = input;
      }
    }
    
    if (coinsInput && amountInput) {
      await coinsInput.clear();
      await coinsInput.fill('1, 2, 5');
      await amountInput.clear();
      await amountInput.fill('11');
      console.log('✅ 输入参数设置完成: 硬币[1,2,5], 金额11');
    } else {
      console.log('❌ 未找到合适的输入框');
    }
    
    // 运行算法
    console.log('▶️ 运行算法...');
    const runButton = page.locator('button:has-text("运行"), button:has-text("开始"), button:has-text("执行")');
    await runButton.click();
    
    // 等待算法执行完成
    await page.waitForTimeout(1000);
    console.log('✅ 算法执行完成');
    
    // 检查是否生成了步骤
    const playButton = page.locator('button[title="播放"]');
    const isPlayButtonEnabled = await playButton.isEnabled();
    console.log(`🎮 播放按钮状态: ${isPlayButtonEnabled ? '启用' : '禁用'}`);
    
    if (isPlayButtonEnabled) {
      // 测试播放控制
      console.log('🎬 测试播放控制...');
      
      // 点击播放按钮
      await playButton.click();
      console.log('▶️ 开始自动播放');
      
      // 等待一段时间观察播放
      await page.waitForTimeout(3000);
      
      // 点击暂停
      const pauseButton = page.locator('button[title="暂停"]');
      if (await pauseButton.isVisible()) {
        await pauseButton.click();
        console.log('⏸️ 暂停播放');
      }
      
      // 测试手动步骤控制
      console.log('👆 测试手动步骤控制...');
      const nextButton = page.locator('button[title="下一步"]');
      const prevButton = page.locator('button[title="上一步"]');
      
      // 点击下一步几次
      for (let i = 0; i < 3; i++) {
        if (await nextButton.isEnabled()) {
          await nextButton.click();
          await page.waitForTimeout(500);
          console.log(`➡️ 执行下一步 ${i + 1}`);
        }
      }
      
      // 点击上一步几次
      for (let i = 0; i < 2; i++) {
        if (await prevButton.isEnabled()) {
          await prevButton.click();
          await page.waitForTimeout(500);
          console.log(`⬅️ 执行上一步 ${i + 1}`);
        }
      }
      
      // 测试进度条
      console.log('📊 测试进度条...');
      const progressBar = page.locator('input[type="range"]');
      if (await progressBar.isVisible()) {
        await progressBar.fill('5');
        await page.waitForTimeout(500);
        console.log('📍 设置进度条到步骤5');
      }
      
      // 测试速度控制
      console.log('⚡ 测试播放速度控制...');
      const speed2xButton = page.locator('button:has-text("2x")');
      if (await speed2xButton.isVisible()) {
        await speed2xButton.click();
        console.log('🚀 设置播放速度为2x');
      }
      
      // 测试重置功能
      console.log('🔄 测试重置功能...');
      const resetButton = page.locator('button[title="重置"]');
      if (await resetButton.isVisible()) {
        await resetButton.click();
        await page.waitForTimeout(500);
        console.log('🔄 执行重置');
      }
      
      console.log('✅ 播放控制测试完成');
    } else {
      console.log('❌ 播放按钮未启用，可能算法未正确生成步骤');
    }
    
    // 测试其他算法
    console.log('🔄 测试其他算法...');
    
    // 查找正确的算法选择器
    const algorithmSelectors = await page.locator('select').all();
    let correctSelector = null;
    
    for (const selector of algorithmSelectors) {
      const options = await selector.locator('option').all();
      for (const option of options) {
        const value = await option.getAttribute('value');
        if (value === 'dp' || value === 'memo' || value === 'greedy' || value === 'brute') {
          correctSelector = selector;
          break;
        }
      }
      if (correctSelector) break;
    }
    
    if (correctSelector) {
      const algorithms = ['memo', 'greedy', 'brute'];
      
      for (const algo of algorithms) {
        console.log(`🧮 测试${algo}算法...`);
        try {
          await correctSelector.selectOption(algo);
          await runButton.click();
          await page.waitForTimeout(1000);
          
          const isEnabled = await playButton.isEnabled();
          console.log(`${algo}算法播放按钮状态: ${isEnabled ? '✅ 启用' : '❌ 禁用'}`);
        } catch (error) {
          console.log(`❌ ${algo}算法测试失败: ${error.message}`);
        }
      }
    } else {
      console.log('❌ 未找到正确的算法选择器');
    }
    
    // 检查可视化区域
    console.log('🎨 检查可视化区域...');
    const visualizationArea = page.locator('.visualization-canvas');
    const isVisible = await visualizationArea.isVisible();
    console.log(`可视化区域可见性: ${isVisible ? '✅ 可见' : '❌ 不可见'}`);
    
    // 检查SVG元素
    const svgElements = await page.locator('svg').count();
    console.log(`📊 SVG元素数量: ${svgElements}`);
    
    console.log('🎉 所有测试完成！');
    
  } catch (error) {
    console.error('❌ 测试过程中出现错误:', error);
  } finally {
    await browser.close();
  }
}

// 运行测试
testCoinChangeVisualization().catch(console.error);