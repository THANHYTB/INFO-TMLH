import React, { useState, useRef } from 'react';
import { 
  Search, 
  Download, 
  RefreshCw, 
  Heart, 
  Shield, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Info,
  Stethoscope,
  Share2,
  Plus,
  ArrowRight,
  Layout,
  Smartphone,
  Square,
  Image as ImageIcon,
  Link as LinkIcon,
  X,
  FileText,
  Dices,
  Facebook,
  Twitter,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toBlob } from 'html-to-image';
import { generateInfographicContent, InfographicData } from './services/gemini';

const IconMap = {
  info: Info,
  alert: AlertCircle,
  check: CheckCircle2,
  heart: Heart,
  activity: Activity,
  shield: Shield,
};

const RANDOM_TOPICS = [
  'Phòng ngừa đột quỵ ở người cao tuổi',
  'Chế độ ăn giảm muối cho người tăng huyết áp',
  'Dấu hiệu nhận biết suy tim sớm',
  'Lợi ích của việc đi bộ đối với tim mạch',
  'Cách kiểm soát đường huyết tại nhà',
  'Chăm sóc sức khỏe tinh thần cho người già',
  'Phòng tránh té ngã ở người cao tuổi',
  'Tầm quan trọng của việc khám sức khỏe định kỳ',
  'Rối loạn nhịp tim: Những điều cần biết',
  'Dinh dưỡng cho bệnh nhân mạch vành',
  'Tác hại của thuốc lá đối với tim mạch',
  'Cách sử dụng máy đo huyết áp tại nhà chính xác',
  'Tập thể dục an toàn cho người bệnh tim',
  'Giữ ấm cơ thể cho người già vào mùa lạnh',
  'Uống đủ nước - Chìa khóa sức khỏe người cao tuổi'
];

type Format = '9-16' | '4-5' | '1-1';

export default function App() {
  const [theme, setTheme] = useState('');
  const [sources, setSources] = useState<string[]>([]);
  const [newSource, setNewSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [data, setData] = useState<InfographicData | null>(null);
  const [format, setFormat] = useState<Format>('9-16');
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const infographicRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!theme.trim()) return;

    setLoading(true);
    try {
      const result = await generateInfographicContent(theme, sources);
      setData(result);
    } catch (error) {
      console.error("Error generating content:", error);
      alert("Có lỗi xảy ra khi tạo nội dung. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleRandomTopic = () => {
    const randomIndex = Math.floor(Math.random() * RANDOM_TOPICS.length);
    const selectedTheme = RANDOM_TOPICS[randomIndex];
    setTheme(selectedTheme);
  };

  const handleTopicClick = (topic: string) => {
    setTheme(topic);
  };

  const addSource = () => {
    if (newSource.trim() && newSource.startsWith('http')) {
      setSources([...sources, newSource.trim()]);
      setNewSource('');
    } else {
      alert("Vui lòng nhập URL hợp lệ (bắt đầu bằng http:// hoặc https://)");
    }
  };

  const removeSource = (index: number) => {
    setSources(sources.filter((_, i) => i !== index));
  };

  const handleDownload = async () => {
    if (infographicRef.current === null) return;
    
    setDownloading(true);
    try {
      // Small delay to ensure everything is settled
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const blob = await toBlob(infographicRef.current, { 
        cacheBust: true,
        backgroundColor: '#ffffff',
        pixelRatio: 2,
      });
      
      if (!blob) throw new Error('Failed to create blob');
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `infographic-${Date.now()}.png`;
      link.href = url;
      link.click();
      
      // Cleanup
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    } catch (err) {
      console.error('Error downloading image:', err);
      alert('Không thể tải ảnh trực tiếp. Vui lòng thử chụp màn hình hoặc kiểm tra kết nối mạng.');
    } finally {
      setDownloading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(data?.title || 'Infographic Sức Khỏe')}`,
  };

  const formats = [
    { id: '9-16', label: 'TikTok/Stories', icon: Smartphone, desc: '9:16' },
    { id: '4-5', label: 'Facebook Feed', icon: ImageIcon, desc: '4:5' },
    { id: '1-1', label: 'Square Post', icon: Square, desc: '1:1' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col md:flex-row">
      {/* Sidebar / Controls */}
      <aside className="w-full md:w-96 bg-white border-r border-stone-200 p-8 flex flex-col gap-8 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Stethoscope size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight text-stone-900">Nội Tim Mạch - Lão Học</h1>
            <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">BVĐK Hậu Lộc</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-stone-700">Chủ đề truyền thông</label>
              <button 
                onClick={handleRandomTopic}
                className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 hover:text-emerald-700 transition-colors"
              >
                <Dices size={12} />
                Chủ đề ngẫu nhiên
              </button>
            </div>
            <form onSubmit={handleGenerate} className="relative flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Ví dụ: Kiểm soát huyết áp..."
                  className="w-full pl-4 pr-10 py-3 bg-stone-100 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all outline-none text-stone-800 placeholder:text-stone-400"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center gap-2 font-bold text-xs"
                >
                  {loading ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <>
                      <span>TẠO</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={handleRandomTopic}
                disabled={loading}
                className="p-3 bg-emerald-100 text-emerald-700 rounded-xl hover:bg-emerald-200 disabled:opacity-50 transition-colors flex items-center justify-center"
                title="Chủ đề ngẫu nhiên"
              >
                <Dices size={20} />
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-stone-700 flex items-center gap-2">
              <FileText size={16} />
              Nguồn tài liệu tham khảo (Tùy chọn)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                placeholder="Dán link tài liệu (WHO, Bộ Y tế...)"
                className="flex-1 px-3 py-2 bg-stone-100 border-none rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                onClick={addSource}
                className="p-2 bg-stone-200 text-stone-600 rounded-lg hover:bg-stone-300 transition-colors"
                title="Thêm nguồn"
              >
                <Plus size={16} />
              </button>
            </div>
            {sources.length > 0 && (
              <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                {sources.map((src, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 p-2 bg-stone-50 rounded-lg border border-stone-100 group">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <LinkIcon size={12} className="text-stone-400 shrink-0" />
                      <span className="text-[10px] text-stone-500 truncate">{src}</span>
                    </div>
                    <button 
                      onClick={() => removeSource(idx)}
                      className="text-stone-300 hover:text-red-500 transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-stone-400 italic">AI sẽ phân tích nội dung từ các link này để thiết kế chính xác hơn.</p>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-stone-700 flex items-center gap-2">
              <Layout size={16} />
              Kích thước mạng xã hội
            </label>
            <div className="grid grid-cols-3 gap-2">
              {formats.map((f) => {
                const Icon = f.icon;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f.id as Format)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      format === f.id 
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700' 
                        : 'border-stone-100 bg-stone-50 text-stone-400 hover:border-stone-200'
                    }`}
                  >
                    <Icon size={20} />
                    <div className="text-center">
                      <p className="text-[10px] font-bold leading-none mb-1">{f.label}</p>
                      <p className="text-[8px] opacity-60">{f.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
            <h3 className="text-sm font-bold text-emerald-900 flex items-center gap-2 mb-2">
              <Info size={16} />
              Gợi ý chủ đề
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Tăng huyết áp', 'Tiểu đường người già', 'Suy tim', 'Đột quỵ'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTopicClick(tag)}
                  disabled={loading}
                  className="text-xs px-3 py-1.5 bg-white text-emerald-700 rounded-full border border-emerald-200 hover:border-emerald-400 transition-colors disabled:opacity-50"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {data && (
          <div className="mt-auto space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDownload}
                disabled={downloading || loading}
                className="flex items-center justify-center gap-2 py-4 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 transition-all shadow-xl shadow-stone-200 disabled:opacity-50"
              >
                {downloading ? (
                  <RefreshCw size={20} className="animate-spin" />
                ) : (
                  <Download size={20} />
                )}
                {downloading ? 'Đang tải...' : 'Tải về'}
              </button>
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center justify-center gap-2 py-4 bg-white border-2 border-stone-200 text-stone-700 rounded-2xl font-bold hover:bg-stone-50 transition-all"
              >
                <Share2 size={20} />
                Chia sẻ
              </button>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full flex items-center justify-center gap-2 py-3 text-stone-400 hover:text-stone-600 transition-colors text-xs font-medium"
            >
              <ExternalLink size={14} />
              Xem bản in (PDF)
            </button>
          </div>
        )}
      </aside>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-stone-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-stone-900">Chia sẻ Infographic</h3>
                <button 
                  onClick={() => setShowShareModal(false)}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-400"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 space-y-8">
                <div className="grid grid-cols-3 gap-4">
                  <a 
                    href={shareLinks.facebook} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className="w-14 h-14 bg-[#1877F2]/10 text-[#1877F2] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Facebook size={28} fill="currentColor" />
                    </div>
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Facebook</span>
                  </a>
                  <a 
                    href={shareLinks.twitter} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className="w-14 h-14 bg-[#1DA1F2]/10 text-[#1DA1F2] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Twitter size={28} fill="currentColor" />
                    </div>
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Twitter</span>
                  </a>
                  <button 
                    onClick={copyToClipboard}
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${
                      copied ? 'bg-emerald-100 text-emerald-600' : 'bg-stone-100 text-stone-600'
                    }`}>
                      {copied ? <Check size={28} /> : <Copy size={28} />}
                    </div>
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                      {copied ? 'Đã chép' : 'Sao chép'}
                    </span>
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Link trực tiếp</label>
                  <div className="flex gap-2 p-1 bg-stone-100 rounded-xl border border-stone-200">
                    <input 
                      type="text" 
                      readOnly 
                      value={window.location.href}
                      className="flex-1 bg-transparent border-none outline-none px-3 text-xs text-stone-500 font-mono truncate"
                    />
                    <button 
                      onClick={copyToClipboard}
                      className="px-4 py-2 bg-white text-stone-900 rounded-lg text-xs font-bold shadow-sm hover:bg-stone-50 transition-colors"
                    >
                      {copied ? 'Xong' : 'Chép'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-stone-50 text-center">
                <p className="text-[10px] text-stone-400 font-medium">
                  Người nhận có thể xem trực tiếp bản thiết kế này trên trình duyệt.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Preview Area */}
      <main className="flex-1 p-4 md:p-12 flex items-center justify-center overflow-auto">
        <AnimatePresence mode="wait">
          {!data && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md"
            >
              <div className="w-20 h-20 bg-stone-200 rounded-full flex items-center justify-center mx-auto mb-6 text-stone-400">
                <Plus size={40} />
              </div>
              <h2 className="text-2xl font-bold text-stone-800 mb-2">Bắt đầu tạo Infographic</h2>
              <p className="text-stone-500">Nhập chủ đề y tế bạn muốn truyền thông để AI thiết kế nội dung và hình ảnh chuyên nghiệp cho Khoa Nội Tim Mạch - Lão Học.</p>
            </motion.div>
          )}

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="text-stone-600 font-medium animate-pulse">Đang thiết kế infographic chuyên sâu...</p>
            </motion.div>
          )}

          {data && !loading && (
            <motion.div
              key={`${format}-${data.title}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
            >
              <div
                className={`infographic-container bg-white relative ratio-${format}`}
                ref={infographicRef}
                id="infographic-preview"
              >
                {/* Infographic Content */}
                <div className="flex flex-col h-full">
                  {/* Part 1: Branding Header (Top) */}
                  <div className="bg-stone-900 text-white px-8 py-4 flex items-center gap-3 shrink-0 border-b border-white/10">
                    <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                      <Stethoscope size={20} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-widest leading-tight">Khoa Nội Tim Mạch - Lão Học</span>
                      <span className="text-[8px] font-bold uppercase tracking-wider opacity-60 leading-tight">Bệnh viện Đa khoa Hậu Lộc</span>
                    </div>
                  </div>

                  {/* Part 2: Educational Content (Title, Subtitle, Sections, Stats) */}
                  <div className="flex-1 flex flex-col">
                    {/* Title & Subtitle */}
                    <header 
                      className={`text-white text-center relative overflow-hidden shrink-0 ${
                        format === '1-1' ? 'py-4 px-6' : format === '4-5' ? 'py-6 px-8' : 'py-10 px-10'
                      }`}
                      style={{ backgroundColor: data.colorPalette.primary }}
                    >
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                      <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full -ml-24 -mb-24 blur-2xl"></div>
                      
                      <div className="relative z-10 flex flex-col items-center">
                        <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.4em] mb-2 opacity-80">Thông Tin Sức Khỏe Cộng Đồng</p>
                        <h2 className={`font-serif font-bold leading-tight mb-2 ${
                          format === '1-1' ? 'text-xl' : format === '4-5' ? 'text-2xl' : 'text-3xl md:text-5xl'
                        }`}>{data.title}</h2>
                        <div className="h-px w-10 bg-white/30 mb-2"></div>
                        <p className={`opacity-95 font-medium leading-relaxed italic max-w-[90%] ${
                          format === '1-1' ? 'text-[10px] line-clamp-1' : format === '4-5' ? 'text-xs line-clamp-2' : 'text-base md:text-xl'
                        }`}>{data.subtitle}</p>
                      </div>
                    </header>

                    {/* Sections & Stats */}
                    <div className={`flex-1 flex flex-col justify-center ${
                      format === '1-1' ? 'p-3 space-y-1.5' : format === '4-5' ? 'p-5 space-y-2.5' : 'p-8 space-y-4'
                    }`}>
                      {/* Sections */}
                      <div className={`grid gap-1.5 md:gap-4 ${format === '1-1' ? 'gap-1' : 'gap-3'}`}>
                        {data.sections.slice(0, 5).map((section, idx) => {
                          const Icon = IconMap[section.iconType] || Info;
                          return (
                            <div key={idx} className={`flex gap-2 md:gap-4 items-start ${format === '1-1' ? 'gap-1.5' : 'gap-3'}`}>
                              <div 
                                className={`rounded-lg flex items-center justify-center shrink-0 shadow-md ${
                                  format === '1-1' ? 'w-6 h-6' : 'w-8 h-8'
                                }`}
                                style={{ backgroundColor: `${data.colorPalette.secondary}20`, color: data.colorPalette.secondary }}
                              >
                                <Icon size={format === '1-1' ? 12 : 16} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className={`font-bold mb-0 text-stone-900 leading-tight ${
                                  format === '1-1' ? 'text-[11px]' : 'text-[14px] md:text-lg'
                                }`}>{section.title}</h4>
                                <p className={`text-stone-600 leading-tight ${
                                  format === '1-1' ? 'text-[9px] line-clamp-1' : 'text-[11px] line-clamp-3'
                                }`}>{section.content}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Statistics */}
                      <div className={`grid grid-cols-2 gap-2 md:gap-4 ${format === '1-1' ? 'gap-1.5' : 'gap-3'}`}>
                        {data.statistics.slice(0, 2).map((stat, idx) => {
                          const cardColor = idx % 2 === 0 ? data.colorPalette.secondary : data.colorPalette.accent;
                          return (
                            <div 
                              key={idx} 
                              className={`rounded-xl border flex flex-col items-center text-center ${
                                format === '1-1' ? 'p-1.5' : 'p-3'
                              }`}
                              style={{ 
                                backgroundColor: `${cardColor}10`,
                                borderColor: `${cardColor}30` 
                              }}
                            >
                              <span 
                                className={`font-black leading-none mb-0.5 ${
                                  format === '1-1' ? 'text-sm' : 'text-lg md:text-2xl'
                                }`}
                                style={{ color: cardColor }}
                              >
                                {stat.value}
                              </span>
                              <span className="text-[6px] md:text-[8px] font-bold uppercase tracking-wider text-stone-500 mb-0.5">{stat.label}</span>
                              <p className="text-[8px] md:text-[10px] text-stone-600 font-medium leading-tight line-clamp-1">{stat.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Part 3: Illustration Section (Below Content) */}
                  <div className={`w-full overflow-hidden relative shrink-0 ${
                    format === '9-16' ? 'h-32 md:h-40' : format === '4-5' ? 'h-24' : 'h-20'
                  }`}>
                    <img 
                      src={`https://picsum.photos/seed/${data.illustrationSeed}/800/400`} 
                      alt="Illustration" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent"></div>
                  </div>

                  {/* Part 4: Contact Information (Bottom) */}
                  <footer 
                    className={`text-center shrink-0 bg-stone-50 border-t border-stone-200 ${
                      format === '1-1' ? 'p-3' : format === '4-5' ? 'p-4' : 'p-8'
                    }`}
                  >
                    <div className={format === '1-1' ? 'mb-1' : 'mb-3'}>
                      <p className="text-emerald-700 font-bold text-[8px] md:text-xs uppercase tracking-widest mb-0.5">Hãy liên hệ để được tư vấn chuyên sâu</p>
                      <div className="h-px w-8 bg-emerald-200 mx-auto"></div>
                    </div>
                    
                    <div className="space-y-0.5">
                      <p className="text-[8px] md:text-[10px] font-black uppercase tracking-wider text-stone-800">Khoa Nội Tim Mạch - Lão Học • BVĐK Hậu Lộc</p>
                      <div className="flex items-center justify-center gap-2 text-stone-600">
                        <span className="text-[8px] md:text-[9px] font-bold">Bs Thành:</span>
                        <span className="text-[9px] md:text-[10px] font-black text-emerald-600">0978136115</span>
                      </div>
                    </div>
                  </footer>
                </div>
              </div>
              
              {downloading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-50 flex items-center justify-center rounded-2xl">
                  <div className="bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3">
                    <RefreshCw size={20} className="animate-spin text-emerald-600" />
                    <span className="text-sm font-bold text-stone-700">Đang chuẩn bị ảnh...</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
