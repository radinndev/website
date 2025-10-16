import { useState } from 'react';

type Language = 'BR' | 'US';

const tosContent = {
  BR: {
    title: 'Termos de serviços da VYNTRA',
    sections: [
      {
        title: 'Termos de Uso',
        items: [
          'Para utilizar nossos serviços, você deve obrigatoriamente concordar com nossos termos independentemente do serviço.',
          'Você concorda que as compras até então realizadas são condicionados apenas em produtos virtuais, não sendo contemplado com produtos físicos ou entregas domiciliares.',
          'Ao utilizar nossos serviços, você concorda com nossos Termos e Políticas de Uso, podendo ser impedido de uso em caso de descumprimento das mesmas.',
          'Você pode ser impedido de utilizar nossos serviços em caso de descumprimento deste termo ou em caso de estar bloqueado e/ou banido de nosso servidor.'
        ]
      },
      {
        title: 'Política de reembolso e informações complementares:',
        items: [
          'O reembolso dos valores monetários e serviços contratados poderão ser solicitados na seguinte condição:',
          {
            type: 'sub',
            items: [
              'Caso o valor tenha sido debitado ou o devido valor tenha sido pago e não tenha recebido os produtos corretamente.',
              'Em caso de algum problema no software que impeça o funcionamento/uso para todos.',
              'Solicitações de reembolso por mal uso/problema individual/gosto pessoal (algo no software não te agradou) serão negadas.'
            ]
          }
        ]
      },
      {
        title: 'Responsabilidade da VYNTRA com você:',
        items: [
          'A VYNTRA reserva-se o direito de preservar suas informações como sua aplicação, a partir do momento que houver utilização dos serviços da VYNTRA.',
          'A equipe da VYNTRA não se responsabiliza pela perda dos produtos (exemplo: che4ts, byp4ss...), sendo de total responsabilidade sua guardar os produtos.',
          'Apenas reiterando o termo 3, a VYNTRA possui sistemas robustos de backup, porém em caso de falha global, a responsabilidade do produto entregue é sua.'
        ]
      }
    ]
  },
  US: {
    title: 'VYNTRA Terms of Service',
    sections: [
      {
        title: 'Terms of Use',
        items: [
          'To use our services, you must agree to our terms regardless of the service.',
          'You agree that purchases made are conditioned only on virtual products, not including physical products or home deliveries.',
          'By using our services, you agree to our Terms and Usage Policies, and may be prevented from use in case of non-compliance.',
          'You may be prevented from using our services in case of breach of this term or if you are blocked and/or banned from our server.'
        ]
      },
      {
        title: 'Refund Policy and Additional Information:',
        items: [
          'Refunds for monetary amounts and contracted services may be requested under the following condition:',
          {
            type: 'sub',
            items: [
              'If the amount has been debited or the due amount has been paid and you have not received the products correctly.',
              'In case of any software problem that prevents functionality/use for everyone.',
              'Refund requests for misuse/individual problem/personal taste (something in the software did not please you) will be denied.'
            ]
          }
        ]
      },
      {
        title: 'VYNTRA\'s Responsibility to You:',
        items: [
          'VYNTRA reserves the right to preserve your information such as your application, from the moment you use VYNTRA services.',
          'The VYNTRA team is not responsible for the loss of products (example: che4ts, byp4ss...), being your total responsibility to keep the products.',
          'Just reiterating term 3, VYNTRA has robust backup systems, however in case of global failure, the responsibility for the delivered product is yours.'
        ]
      }
    ]
  }
};

export default function ToS() {
  const [language, setLanguage] = useState<Language>('BR');
  const content = tosContent[language];

  return (
    <div className="min-h-screen pt-[130px] pb-16 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-[rgb(21,19,24)] border border-[rgb(30,27,34)] rounded-xl p-8 md:p-12">
          {/* Language Selector */}
          <div className="flex gap-3 mb-8">
            <button
              onClick={() => setLanguage('BR')}
              className={`px-6 py-2 rounded-lg text-[14px] font-medium transition-all duration-300 ${
                language === 'BR'
                  ? 'bg-[rgb(75,70,175)] text-white'
                  : 'bg-[rgb(18,17,21)] text-gray-400 hover:text-white border border-[rgb(30,27,34)]'
              }`}
            >
              🇧🇷 BR
            </button>
            <button
              onClick={() => setLanguage('US')}
              className={`px-6 py-2 rounded-lg text-[14px] font-medium transition-all duration-300 ${
                language === 'US'
                  ? 'bg-[rgb(75,70,175)] text-white'
                  : 'bg-[rgb(18,17,21)] text-gray-400 hover:text-white border border-[rgb(30,27,34)]'
              }`}
            >
              🇺🇸 US
            </button>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-8">
            {content.title}
          </h1>

          {/* Content Sections */}
          <div className="space-y-8">
            {content.sections.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h2 className="text-xl font-semibold text-white mb-4">
                  {section.title}
                </h2>
                <ol className="space-y-3 list-decimal list-inside">
                  {section.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-gray-400 leading-relaxed">
                      {typeof item === 'string' ? (
                        item
                      ) : (
                        <>
                          <ul className="mt-2 ml-8 space-y-2 list-disc list-inside">
                            {item.items.map((subItem, subIndex) => (
                              <li key={subIndex} className="text-gray-400">
                                {subItem}
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-gray-400 text-sm">
            © 2025 VYNTRA. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}
