import {
	MarkdownView,
	Notice,
	Plugin,
	TFile,
	arrayBufferToBase64,
} from 'obsidian';

//TODO: Декомпозировать

type AllowedExtension = 'png' | 'jpg' | 'jpeg' | 'gif' | 'svg' | 'webp' | 'bmp' | 'ico' | 'tiff' | 'tif';

export default class Base64Inator2000 extends Plugin {
	// settings!: Base64Inator2000PluginSettings;

	async onload() {
		//Добавляем кнопку перевода в base 64 только для картинок
		this.app.workspace.on('file-menu', (menu, file) => {
			// Проверяем, является ли файл изображением
			if (
				file instanceof TFile &&
				//TODO: Вынести в отдельный тип
				['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp'].includes(
					file.extension,
				)
			) {
				menu.addItem((item) => {
					item.setTitle('Вставить как base64')
						.setIcon('image')
						.onClick(async () => {
							try {
								// 1. Читаем файл как ArrayBuffer
								const arrayBuffer = await this.app.vault.readBinary(file);


								// 2. Конвертируем в base64
								const base64 = arrayBufferToBase64(arrayBuffer);

								// 3. Формируем data URL
								const mimeType = getMimeType(file.extension);
								const dataUrl = `data:${mimeType};base64,${base64}`;
								const dataTemplate = `![${file.name}${(new Date()).toString()}](${dataUrl})`

								// 4. Получаем активный редактор
								const activeView =
									this.app.workspace.getActiveViewOfType(
										MarkdownView,
									);
								if (!activeView) {
									new Notice('Нет активного редактора');
									return;
								}

								const editor = activeView.editor;
								const cursor = editor.getCursor();
								editor.replaceRange(
									dataTemplate,
									cursor,
								);
								new Notice('Base64 изображение вставлено');
								// eslint-disable-next-line obsidianmd/prefer-file-manager-trash-file
								await this.app.vault.delete(file);
							} catch (error) {
								console.error(
									'Ошибка при конвертации изображения:',
									error,
								);
								new Notice(
									'Ошибка при конвертации изображения',
								);
							}
						});
				});
			}
		});

		// Вспомогательная функция для определения MIME типа
		function getMimeType(extension: string): string {
			const mimeTypes: Record<string, string> = {
				png: 'image/png',
				jpg: 'image/jpeg',
				jpeg: 'image/jpeg',
				gif: 'image/gif',
				svg: 'image/svg+xml',
				webp: 'image/webp',
				bmp: 'image/bmp',
				ico: 'image/x-icon',
				tiff: 'image/tiff',
				tif: 'image/tiff',
			};
			return mimeTypes[extension.toLowerCase()] || 'image/png';
		}
	}

	onunload() {}
}