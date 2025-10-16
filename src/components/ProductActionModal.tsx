import { useState, useRef } from 'react';
import { Image } from 'lucide-react';

interface ProductActionModalProps {
  product: {
    _id: string;
    name: string;
    version: string;
    isEnabled: boolean;
    imageUrl?: string;
  };
  onClose: () => void;
  onEdit: (productId: string, newName: string, newVersion: string, newStatus: string, newLogo?: string) => void;
  onDelete: (productId: string) => void;
}

export default function ProductActionModal({
  product,
  onClose,
  onEdit,
  onDelete
}: ProductActionModalProps) {
  const [selectedLogo, setSelectedLogo] = useState<string | undefined>(product.imageUrl);
  const [productName, setProductName] = useState(product.name);
  const [productVersion, setProductVersion] = useState(product.version);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Arquivo muito grande. Tamanho máximo permitido: 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = () => {
    if (!productName.trim()) {
      alert('Por favor, digite o nome do produto');
      return;
    }
    if (!productVersion.trim()) {
      alert('Por favor, digite a versão do produto');
      return;
    }
    
    // Sempre manter o status atual quando editando
    const currentStatus = product.isEnabled ? 'Ativo' : 'Inativo';
    onEdit(product._id, productName, productVersion, currentStatus, selectedLogo);
    onClose();
  };

  const handleDisable = () => {
    const newStatus = product.isEnabled ? 'Inativo' : 'Ativo';
    onEdit(product._id, productName, productVersion, newStatus, selectedLogo);
    onClose();
  };

  const handleDelete = () => {
    if (!confirm(`Are you sure you want to delete product ${product.name}? This action cannot be undone.`)) {
      return;
    }

    onDelete(product._id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
    >
      <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[14px] w-full max-w-[450px] p-8 relative animate-scaleIn">
        <div className="mb-6">
          <h2 className="text-white text-2xl font-bold mb-1">Product Actions</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Nome do Produto:
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-sm placeholder-gray-500 focus:outline-none transition-colors"
              placeholder="Digite o nome do produto"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Versão:
            </label>
            <input
              type="text"
              value={productVersion}
              onChange={(e) => setProductVersion(e.target.value)}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-sm placeholder-gray-500 focus:outline-none transition-colors"
              placeholder="1.0.0"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Imagem do Produto:
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              onClick={handleLogoClick}
              className="w-full h-48 bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] flex flex-col items-center justify-center cursor-pointer transition-colors hover:border-[rgb(75,70,175)]"
            >
              {selectedLogo ? (
                <div className="w-full h-full flex items-center justify-center bg-transparent rounded-[12px] overflow-hidden">
                  <img src={selectedLogo} alt="Product logo" className="max-w-full max-h-full object-contain" />
                </div>
              ) : (
                <>
                  <Image className="w-10 h-10 text-gray-500 mb-3" />
                  <p className="text-[rgb(75,70,175)] text-sm mb-1">Clique para fazer upload</p>
                  <p className="text-gray-500 text-xs">PNG, JPG até 10MB</p>
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleEdit}
            className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[14px] py-3 font-medium text-sm transition-colors"
          >
            Edit Product
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleDisable}
              className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[14px] py-3 font-medium text-sm transition-colors"
            >
              {product.isEnabled ? 'Disable' : 'Enable'} Product
            </button>

            <button
              onClick={handleDelete}
              className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[14px] py-3 font-medium text-sm transition-colors"
            >
              Delete Product
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-[rgb(32,31,37)] hover:bg-[rgb(40,38,45)] text-gray-300 rounded-[14px] py-3 font-medium text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
